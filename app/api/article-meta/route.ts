import { lookup } from "node:dns/promises"
import { isIP } from "node:net"

import { fetchQuery } from "convex/nextjs"
import type { NextRequest } from "next/server"

import { api } from "@/convex/_generated/api"
import { convexAuthNextjsAccessToken } from "@/lib/auth/nextjs"

/**
 * Reads an article page's metadata (Open Graph, meta tags and JSON-LD) so the
 * admin importer can fill in title, summary, image, author, category and
 * date. Admins only, and only public https pages: the server never fetches
 * localhost, private networks or cloud metadata addresses for anyone.
 */

const MAX_REDIRECTS = 5
const MAX_BYTES = 2 * 1024 * 1024
const TIMEOUT_MS = 10_000

const fail = (error: string, status = 400) =>
  Response.json({ error }, { status, headers: { "cache-control": "no-store" } })

// --------------------------------------------------------------- SSRF guard

function ipv4Private(ip: string) {
  const [a, b] = ip.split(".").map(Number)
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) || // carrier-grade NAT
    (a === 169 && b === 254) || // link-local, cloud metadata
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224 // multicast and reserved
  )
}

function ipPrivate(ip: string) {
  if (isIP(ip) === 4) return ipv4Private(ip)
  const v6 = ip.toLowerCase()
  const mapped = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
  if (mapped) return ipv4Private(mapped[1])
  return (
    v6 === "::" ||
    v6 === "::1" ||
    v6.startsWith("fc") ||
    v6.startsWith("fd") || // unique local
    /^fe[89ab]/.test(v6) || // link-local
    v6.startsWith("ff") || // multicast
    v6.startsWith("::ffff:") ||
    v6.startsWith("64:ff9b:") // NAT64
  )
}

/** Throws unless the URL is https on a public host. */
async function assertPublic(url: URL) {
  if (url.protocol !== "https:") throw new Error("Only https links work.")
  if (url.username || url.password) throw new Error("That link isn't allowed.")
  if (url.port && url.port !== "443") {
    throw new Error("That link isn't allowed.")
  }
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase()
  if (
    isIP(host) ||
    !host.includes(".") ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new Error("That link isn't allowed.")
  }
  let addresses: { address: string }[]
  try {
    addresses = await lookup(host, { all: true, verbatim: true })
  } catch {
    throw new Error("Couldn't find that site.")
  }
  if (!addresses.length || addresses.some((a) => ipPrivate(a.address))) {
    throw new Error("That link isn't allowed.")
  }
}

/** Fetches a page, checking every redirect hop against the guard. */
async function fetchPage(start: URL) {
  let url = start
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublic(url)
    const res = await fetch(url, {
      redirect: "manual",
      signal,
      cache: "no-store",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; VRVectorImporter/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    })
    const location = res.headers.get("location")
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel()
      url = new URL(location, url)
      continue
    }
    if (!res.ok) {
      await res.body?.cancel()
      throw new Error(`The site responded with ${res.status}.`)
    }
    const type = res.headers.get("content-type") ?? ""
    if (!/text\/html|application\/xhtml/.test(type)) {
      await res.body?.cancel()
      throw new Error("That link isn't a web page.")
    }
    return { url, html: await readCapped(res) }
  }
  throw new Error("That link redirects too many times.")
}

/** Reads at most MAX_BYTES; metadata lives in the <head> anyway. */
async function readCapped(res: Response) {
  const reader = res.body?.getReader()
  if (!reader) return ""
  const decoder = new TextDecoder()
  let html = ""
  let bytes = 0
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.byteLength
    html += decoder.decode(value, { stream: true })
  }
  await reader.cancel().catch(() => {})
  return html
}

// ------------------------------------------------------------------ parsing

function decodeEntities(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16))
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
}

/** Reads `<meta property|name="key" content="…">` in either attribute order. */
function meta(html: string, key: string) {
  const k = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const m =
    html.match(
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${k}["'][^>]*content=(["'])(.*?)\\1`,
        "i"
      )
    ) ??
    html.match(
      new RegExp(
        `<meta[^>]+content=(["'])(.*?)\\1[^>]*(?:property|name)=["']${k}["']`,
        "i"
      )
    )
  return m ? decodeEntities(m[2]).trim() || undefined : undefined
}

type Ld = Record<string, unknown>

/** The first schema.org Article-like object in the page's JSON-LD. */
function jsonLd(html: string): Ld | undefined {
  const blocks = html.matchAll(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  )
  for (const [, body] of blocks) {
    try {
      const data = JSON.parse(body) as unknown
      const root = Array.isArray(data) ? data : [data]
      const items = root.flatMap((d) =>
        d &&
        typeof d === "object" &&
        "@graph" in d &&
        Array.isArray(d["@graph"])
          ? (d["@graph"] as unknown[])
          : [d]
      )
      const article = items.find(
        (d): d is Ld =>
          !!d &&
          typeof d === "object" &&
          ("datePublished" in d || "headline" in d)
      )
      if (article) return article
    } catch {
      // Ignore malformed blocks.
    }
  }
}

const str = (v: unknown) =>
  typeof v === "string" && v.trim() ? decodeEntities(v.trim()) : undefined

function nameOf(v: unknown): string | undefined {
  const first = Array.isArray(v) ? v[0] : v
  if (typeof first === "string") return str(first)
  if (first && typeof first === "object" && "name" in first) {
    return str((first as Ld).name)
  }
}

function imageOf(v: unknown): string | undefined {
  const first = Array.isArray(v) ? v[0] : v
  if (typeof first === "string") return str(first)
  if (first && typeof first === "object" && "url" in first) {
    return str((first as Ld).url)
  }
}

const isoDay = (s: unknown) =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}/.test(s)
    ? s.slice(0, 10)
    : undefined

/** Only absolute https URLs, resolved against the page. */
function httpsUrl(value: string | undefined, base: URL) {
  if (!value) return undefined
  try {
    const url = new URL(value, base)
    return url.protocol === "https:" ? url.toString() : undefined
  } catch {
    return undefined
  }
}

/** `article:author` is often a profile URL rather than a name. */
const notUrl = (s: string | undefined) =>
  s && !/^https?:\/\//i.test(s) ? s : undefined

const clip = (s: string | undefined, max: number) =>
  s && s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s

// -------------------------------------------------------------------- route

export async function GET(request: NextRequest) {
  const token = await convexAuthNextjsAccessToken()
  const me = token
    ? await fetchQuery(api.users.me, {}, { token }).catch(() => null)
    : null
  if (!me) return fail("Sign in as an admin first.", 401)

  let url: URL
  try {
    url = new URL(request.nextUrl.searchParams.get("url") ?? "")
  } catch {
    return fail("That isn't a valid link.")
  }

  let page: { url: URL; html: string }
  try {
    page = await fetchPage(url)
  } catch (e) {
    const message =
      e instanceof Error && e.name !== "TimeoutError" && e.name !== "TypeError"
        ? e.message
        : "Couldn't reach that site."
    return fail(message, 502)
  }

  const { html } = page
  const ld = jsonLd(html)
  const title =
    meta(html, "og:title") ??
    meta(html, "twitter:title") ??
    str(ld?.headline) ??
    str(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1])
  const canonical =
    httpsUrl(meta(html, "og:url"), page.url) ?? page.url.toString()

  return Response.json(
    {
      url: canonical,
      title: clip(title, 200),
      description: clip(
        meta(html, "og:description") ??
          meta(html, "description") ??
          str(ld?.description),
        400
      ),
      image: httpsUrl(
        meta(html, "og:image") ??
          meta(html, "twitter:image") ??
          imageOf(ld?.image),
        page.url
      ),
      author:
        meta(html, "author") ??
        nameOf(ld?.author) ??
        notUrl(meta(html, "article:author")) ??
        // Ghost (UploadVR and others) labels the author for Twitter cards.
        (meta(html, "twitter:label1") === "Written by"
          ? meta(html, "twitter:data1")
          : undefined),
      category:
        meta(html, "article:section") ??
        str(ld?.articleSection) ??
        meta(html, "article:tag"),
      date:
        isoDay(meta(html, "article:published_time")) ??
        isoDay(ld?.datePublished),
    },
    { headers: { "cache-control": "no-store" } }
  )
}
