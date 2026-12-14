#!/usr/bin/env node
/**
 * Imports a StormXR Convex backup (articles + _storage) into this project.
 *
 *   node scripts/import-stormxr.mjs <backup-folder> [--dry-run] [--prod]
 *
 * Uses `npx convex run` with your logged-in CLI, so it targets the dev
 * deployment unless you pass --prod. Needs convex/importStormxr.ts pushed to
 * that deployment (`npx convex dev --once`, or `npx convex deploy` for prod).
 *
 * Imported articles never email subscribers. Re-running skips articles whose
 * slug or link already exists.
 */
import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const prod = args.includes("--prod")
const dir = resolve(args.find((a) => !a.startsWith("--")) ?? "")

if (!existsSync(join(dir, "articles/documents.jsonl"))) {
  console.error(
    "Usage: node scripts/import-stormxr.mjs <backup-folder> [--dry-run] [--prod]\n" +
      "The folder must contain articles/documents.jsonl and _storage/."
  )
  process.exit(1)
}

function convex(fn, fnArgs = {}) {
  const out = execFileSync(
    "npx",
    ["convex", "run", fn, JSON.stringify(fnArgs), ...(prod ? ["--prod"] : [])],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64e6 }
  )
  return JSON.parse(out)
}

const readJsonl = (path) =>
  readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l))

// ------------------------------------------------------------------ files

const storageDir = join(dir, "_storage")
const storageIndex = existsSync(join(storageDir, "documents.jsonl"))
  ? readJsonl(join(storageDir, "documents.jsonl"))
  : []
const storageFiles = existsSync(storageDir) ? readdirSync(storageDir) : []
/** internalId (the uuid in storage URLs) → file on disk. */
const fileByUuid = new Map()
for (const f of storageIndex) {
  const name = storageFiles.find(
    (n) => n.startsWith(`${f._id}.`) || n === f._id
  )
  if (name) {
    fileByUuid.set(f.internalId, {
      path: join(storageDir, name),
      filename: name,
      contentType: f.contentType ?? "application/octet-stream",
      size: f.size,
    })
  }
}

const STORAGE_URL =
  /https:\/\/[a-z0-9-]+\.convex\.cloud\/api\/storage\/([0-9a-f-]{36})/g

// --------------------------------------------------------------- articles

const FIELDS = [
  "title",
  "author",
  "category",
  "date",
  "published",
  "headerImage",
  "link",
  "source",
  "status",
  "slug",
  "content",
  "excerpt",
  "tags",
  "featured",
  "scheduledFor",
  "metaDescription",
  "canonicalUrl",
  "updatedAt",
]

function clean(row) {
  const a = {}
  for (const k of FIELDS)
    if (row[k] !== undefined && row[k] !== null) a[k] = row[k]
  a.source ??= a.link ? "link" : "native"
  a.status ??= a.published ? "published" : "draft"
  a.published = a.status === "published"
  a.date = Math.round(a.date ?? row._creationTime)
  if (a.updatedAt) a.updatedAt = Math.round(a.updatedAt)
  return a
}

const rows = readJsonl(join(dir, "articles/documents.jsonl")).map(clean)
const { slugs, links } = convex("importStormxr:existing")
const taken = { slugs: new Set(slugs), links: new Set(links) }

const toImport = []
const skipped = []
for (const a of rows) {
  const dupe =
    (a.slug && taken.slugs.has(a.slug)) || (a.link && taken.links.has(a.link))
  if (dupe) {
    skipped.push(a.title)
    continue
  }
  if (a.slug) taken.slugs.add(a.slug)
  if (a.link) taken.links.add(a.link)
  toImport.push(a)
}

const needed = new Set()
/** uuid → URL, for files referenced but missing from the backup. */
const missing = new Map()
for (const a of toImport) {
  for (const [url, uuid] of JSON.stringify(a).matchAll(STORAGE_URL)) {
    if (fileByUuid.has(uuid)) needed.add(uuid)
    else missing.set(uuid, { url, title: a.title })
  }
}

// Files missing from the backup are downloaded from their original URL if it
// still works; otherwise the article keeps pointing at the old URL.
const unmapped = []
const downloaded = new Map() // uuid → { bytes, contentType }
for (const [uuid, { url, title }] of missing) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
    if (!res.ok) throw new Error(String(res.status))
    const bytes = Buffer.from(await res.arrayBuffer())
    const contentType =
      res.headers.get("content-type") ?? "application/octet-stream"
    downloaded.set(uuid, { bytes, contentType })
    const ext = contentType.split("/")[1]?.split(/[;+]/)[0] ?? "bin"
    fileByUuid.set(uuid, {
      bytes,
      filename: `${uuid}.${ext}`,
      contentType,
      size: bytes.length,
    })
    needed.add(uuid)
  } catch {
    unmapped.push(`${title}: ${url}`)
  }
}

const count = (s) => toImport.filter((a) => a.source === s).length
console.log(`Target: ${prod ? "PRODUCTION" : "dev"} deployment`)
console.log(`Articles in backup: ${rows.length}`)
console.log(
  `To import: ${toImport.length} (${count("native")} written, ${count("link")} links)`
)
console.log(`Already here, skipped: ${skipped.length}`)
console.log(
  `Images to copy: ${needed.size} (${downloaded.size} downloaded because they're missing from the backup)`
)
if (unmapped.length) {
  console.log(
    `Images that couldn't be found (old URL kept): ${unmapped.length}`
  )
  for (const u of unmapped) console.log(`  - ${u}`)
}
if (dryRun) {
  console.log("\nDry run: nothing was written.")
  process.exit(0)
}
if (toImport.length === 0) process.exit(0)

// ----------------------------------------------------------------- upload

const uuids = [...needed]
const newUrl = new Map() // uuid → { url, mediaId }
if (uuids.length) {
  const uploadUrls = convex("importStormxr:uploadUrls", { count: uuids.length })
  const uploaded = []
  for (const [i, uuid] of uuids.entries()) {
    const f = fileByUuid.get(uuid)
    const res = await fetch(uploadUrls[i], {
      method: "POST",
      headers: { "Content-Type": f.contentType },
      body: f.bytes ?? readFileSync(f.path),
    })
    if (!res.ok)
      throw new Error(`Upload of ${f.filename} failed: ${res.status}`)
    const { storageId } = await res.json()
    uploaded.push({
      uuid,
      file: {
        storageId,
        filename: f.filename,
        contentType: f.contentType,
        size: f.size,
      },
    })
    console.log(`Uploaded ${f.filename}`)
  }
  const saved = convex("importStormxr:registerFiles", {
    files: uploaded.map((u) => u.file),
  })
  saved.forEach((s, i) => newUrl.set(uploaded[i].uuid, s))
}

// ----------------------------------------------------------------- insert

const prepared = toImport.map((a) => {
  const mediaIds = new Set()
  const json = JSON.stringify(a).replace(STORAGE_URL, (url, uuid) => {
    const n = newUrl.get(uuid)
    if (!n) return url
    mediaIds.add(n.mediaId)
    return n.url
  })
  return { article: JSON.parse(json), mediaIds: [...mediaIds] }
})

// Batches stay well under the command-line argument limit.
let imported = 0
let batch = []
let size = 0
const flush = () => {
  if (!batch.length) return
  const results = convex("importStormxr:importArticles", { articles: batch })
  for (const r of results) {
    if (r.result === "imported") imported++
    else console.log(`Skipped (already here): ${r.title}`)
  }
  batch = []
  size = 0
}
for (const p of prepared) {
  const bytes = JSON.stringify(p).length
  if (size + bytes > 200_000) flush()
  batch.push(p)
  size += bytes
}
flush()

console.log(`\nDone. Imported ${imported} article(s). No emails were sent.`)
