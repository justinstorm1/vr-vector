/**
 * Shared article helpers. Used by the Next.js app and by Convex functions,
 * so keep this file free of runtime imports.
 */
import type { FunctionReturnType } from "convex/server"

// Relative, so Convex (which has no "@/" alias) can import this file too.
import type { api } from "../convex/_generated/api"

export type ArticleSummary = FunctionReturnType<
  typeof api.articles.listPublishedArticles
>[number]

/** The public articles hub. Articles live at `${ARTICLES_PATH}/{slug}`. */
export const ARTICLES_PATH = "/articles"
export const FEED_PATH = `${ARTICLES_PATH}/feed.xml`
export const PREVIEW_PATH = `${ARTICLES_PATH}/preview`
export const DEFAULT_AUTHOR = "Craig Storm"

/** Slugs that would collide with routes under /articles. */
export const reservedSlugs = [
  "admin",
  "articles",
  "category",
  "tag",
  "feed.xml",
  "preview",
]

/** Imported links point at another site; written articles live here. */
export function isExternal(article: { source?: string; link?: string }) {
  return article.source === "link" && !!article.link
}

/** Short name of the site an imported article lives on, for "Read on …". */
export function externalSourceName(link: string | undefined) {
  try {
    return new URL(link ?? "").hostname.replace(/^www\./, "")
  } catch {
    return "the web"
  }
}

export function articleHref(article: {
  _id: string
  slug?: string
  source?: string
  link?: string
}) {
  if (isExternal(article)) return article.link!
  return `${ARTICLES_PATH}/${article.slug ?? article._id}`
}

export const categoryHref = (name: string) =>
  `${ARTICLES_PATH}/category/${slugify(name)}`

/**
 * VR fitness articles, listed on the VR Vector Athletics page: any article
 * whose category or a tag mentions fitness ("Fitness", "VR Fitness", …).
 */
export function isFitnessArticle(article: {
  category: string
  tags?: string[]
}) {
  return [article.category, ...(article.tags ?? [])].some((name) =>
    slugify(name).split("-").includes("fitness")
  )
}

export const tagHref = (tag: string) => `${ARTICLES_PATH}/tag/${slugify(tag)}`

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "")
}

/** "Jan 5, 2026". UTC, so a picked date never shifts by time zone. */
export function formatArticleDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

/**
 * Fonts writers can apply to text. `value` is stored on TipTap's `textStyle`
 * mark as `fontFamily`; the public renderer only honours these.
 */
export const articleFonts = [
  { label: "Default", value: "" },
  { label: "Display", value: "var(--font-article-display)" },
  { label: "Serif", value: "var(--font-serif)" },
  { label: "Mono", value: "var(--font-mono)" },
] as const

export const isArticleFont = (value: unknown): value is string =>
  typeof value === "string" &&
  value !== "" &&
  articleFonts.some((f) => f.value === value)

/**
 * `limit` articles to read next: the most similar first (shared tags count
 * twice, a shared category once, newer breaks ties), then the newest.
 * `all` must be sorted newest first.
 */
export function relatedArticles<
  T extends { _id: string; category: string; tags?: string[]; date: number },
>(article: Pick<T, "_id" | "category" | "tags">, all: T[], limit = 3) {
  const tags = new Set((article.tags ?? []).map(slugify))
  const others = all.filter((a) => a._id !== article._id)
  const similar = others
    .map((a) => ({
      a,
      score:
        (a.tags ?? []).filter((t) => tags.has(slugify(t))).length * 2 +
        (a.category === article.category ? 1 : 0),
    }))
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score || y.a.date - x.a.date)
    .slice(0, limit)
    .map((r) => r.a)
  const newest = others.filter((a) => !similar.includes(a))
  return [...similar, ...newest].slice(0, limit)
}

type TextNode = {
  type?: string
  text?: string
  attrs?: Record<string, unknown>
  content?: TextNode[]
}

const isInline = (n: TextNode) => n.type === "text" || n.type === "hardBreak"

/** All of a node's text; inline runs join directly, blocks with a space. */
const nodeText = (n: TextNode): string =>
  n.type === "text"
    ? (n.text ?? "")
    : n.type === "hardBreak"
      ? " "
      : (n.content ?? [])
          .map((c) => (isInline(c) ? nodeText(c) : ` ${nodeText(c)} `))
          .join("")

/** Plain-text opening of a TipTap document, cut at a word boundary. */
export function excerptFromContent(content: unknown, max = 160) {
  const doc = content as TextNode | null
  const text = (doc?.content ?? [])
    .filter((n) => n.type === "paragraph")
    .map(nodeText)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
  if (text.length <= max) return text || undefined
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`
}

/** Minutes to read a TipTap document at ~230 words a minute, at least 1. */
export function readingMinutes(content: unknown) {
  const words = nodeText((content as TextNode | null) ?? {})
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 230))
}

export type ArticleHeading = {
  /** Position among the document's top-level nodes. */
  index: number
  id: string
  text: string
  level: number
}

/** Top-level headings with unique anchor ids, for a table of contents. */
export function articleHeadings(content: unknown): ArticleHeading[] {
  const seen = new Map<string, number>()
  return ((content as TextNode | null)?.content ?? []).flatMap((n, index) => {
    if (n.type !== "heading") return []
    const text = nodeText(n).replace(/\s+/g, " ").trim()
    const base = slugify(text) || "section"
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    const level = Math.min(Math.max(Number(n.attrs?.level) || 2, 2), 4)
    return text
      ? [{ index, id: count ? `${base}-${count + 1}` : base, text, level }]
      : []
  })
}
