"use client"

import { ArrowDown, Search, X } from "lucide-react"
import * as React from "react"

import { ArticleCard } from "@/components/articles/article-card"
import type { ArticleSummary } from "@/lib/articles"
import { cx } from "@/lib/cx"

const PAGE_SIZE = 18
/** Category chips shown above the grid. */
const MAX_CHIPS = 8

/** Every word of the query appears somewhere in the article's text. */
function matches(article: ArticleSummary, words: string[]) {
  const haystack = [
    article.title,
    article.excerpt,
    article.category,
    article.author,
    ...(article.tags ?? []),
  ]
    .join(" ")
    .toLowerCase()
  return words.every((w) => haystack.includes(w))
}

/**
 * Featured latest article, search, category filter chips, and a paged grid.
 * Press "/" anywhere on the page to jump to search.
 */
export function ArticlesBrowser({
  articles,
  filters = true,
}: {
  articles: ArticleSummary[]
  /** Show the category filter chips. */
  filters?: boolean
}) {
  const [category, setCategory] = React.useState<string | null>(null)
  const [visible, setVisible] = React.useState(PAGE_SIZE)
  const [query, setQuery] = React.useState("")
  const searchRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (!filters) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (
        e.key !== "/" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      ) {
        return
      }
      e.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [filters])

  const categories = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of articles) {
      counts.set(a.category, (counts.get(a.category) ?? 0) + 1)
    }
    // Only the biggest categories get a chip; search still finds the rest.
    return [...counts]
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_CHIPS)
      .map(([name]) => name)
  }, [articles])

  if (articles.length === 0) {
    return (
      <p className="rounded-[4px] border border-dashed border-border p-10 text-center text-text-secondary">
        New articles are on the way. Check back soon.
      </p>
    )
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const searching = words.length > 0
  const filtered = articles.filter(
    (a) =>
      (!category || a.category === category) &&
      (!searching || matches(a, words))
  )
  // While searching, every result gets the same weight: no featured card.
  const featured = searching ? undefined : filtered[0]
  const rest = searching ? filtered : filtered.slice(1)
  const shown = rest.slice(0, visible)

  const chip = (active: boolean) =>
    cx(
      "shrink-0 rounded-[3px] border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors",
      active
        ? "border-primary bg-primary text-background"
        : "border-border text-text-secondary hover:border-text-secondary hover:text-text-primary"
    )

  return (
    <div>
      {filters && (
        <div className="relative mb-4 max-w-md">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-secondary"
          />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setVisible(PAGE_SIZE)
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setQuery("")
                e.currentTarget.blur()
              }
            }}
            placeholder="Search articles"
            aria-label="Search articles"
            className="h-11 w-full rounded-[3px] border border-border bg-surface/60 pr-20 pl-11 text-[0.9375rem] text-text-primary transition-colors outline-none placeholder:text-text-secondary/70 focus:border-primary [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                searchRef.current?.focus()
              }}
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-[3px] text-text-secondary transition-colors hover:text-text-primary"
            >
              <X className="size-4" />
              <span className="sr-only">Clear search</span>
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="absolute top-1/2 right-4 hidden -translate-y-1/2 rounded-[3px] border border-border px-1.5 font-mono text-xs text-text-secondary sm:block"
            >
              /
            </kbd>
          )}
        </div>
      )}
      {filters && (
        <div
          role="toolbar"
          aria-label="Filter by category"
          // Scrolling clips overflow on every side, so pad (and pull back with
          // negative margins) enough room for the chips' rings.
          className="-mx-4 -mt-1 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-1 pb-2 sm:-mx-1 sm:flex-wrap sm:px-1"
        >
          <button
            type="button"
            aria-pressed={category === null}
            onClick={() => {
              setCategory(null)
              setVisible(PAGE_SIZE)
            }}
            className={chip(category === null)}
          >
            All <span className="opacity-60">{articles.length}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c)
                setVisible(PAGE_SIZE)
              }}
              className={chip(category === c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <p
        aria-live="polite"
        className={cx("text-sm text-text-secondary", searching && "mt-6")}
      >
        {searching &&
          (filtered.length === 0
            ? `No articles match “${query.trim()}”${category ? ` in ${category}` : ""}.`
            : `${filtered.length} ${filtered.length === 1 ? "article" : "articles"} found`)}
      </p>

      <div className={cx("grid gap-x-8 gap-y-14", filters && "mt-10")}>
        {featured && <ArticleCard article={featured} featured />}
        {shown.length > 0 && (
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((a) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
        )}
      </div>

      {rest.length > visible && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-border px-5 text-sm font-medium text-text-primary transition-colors hover:border-text-secondary"
          >
            Load more articles
            <ArrowDown aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
