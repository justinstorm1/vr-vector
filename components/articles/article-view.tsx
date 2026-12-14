import { ArrowLeft, ArrowRight, ChevronRight, List } from "lucide-react"
import Link from "next/link"

import { ArticleCard } from "@/components/articles/article-card"
import { ArticleContent } from "@/components/articles/article-content"
import { ArticleImage } from "@/components/articles/article-image"
import { ReadingProgress } from "@/components/articles/reading-progress"
import { ShareButtons } from "@/components/articles/share-buttons"
import {
  ARTICLES_PATH,
  articleHeadings,
  articleHref,
  categoryHref,
  formatArticleDate,
  readingMinutes,
  tagHref,
  type ArticleSummary,
} from "@/lib/articles"
import { siteConfig } from "@/lib/site-config"

export type ArticleViewData = {
  title: string
  category: string
  author: string
  date: number
  excerpt?: string
  headerImage?: string
  content?: unknown
  tags?: string[]
}

/**
 * A written article as readers see it. Shared by the public article page
 * and the admin preview so the two never drift apart. The preview leaves out
 * sharing and the surrounding articles, which only make sense once live.
 */
export function ArticleView({
  article,
  shareUrl,
  related = [],
  newer,
  older,
}: {
  article: ArticleViewData
  /** Absolute URL of the live article. */
  shareUrl?: string
  related?: ArticleSummary[]
  /** The next and previous written articles, by date. */
  newer?: ArticleSummary
  older?: ArticleSummary
}) {
  const toc = articleHeadings(article.content).filter((h) => h.level <= 3)

  return (
    <>
      <article className="pt-[calc(var(--header-height)+3.5rem)]">
        <ReadingProgress />

        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <Link
              href={ARTICLES_PATH}
              className="inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              All articles
            </Link>

            <header className="mt-10">
              <Link
                href={categoryHref(article.category)}
                className="flex w-fit items-center gap-3 eyebrow transition-colors hover:text-text-primary"
              >
                <span aria-hidden="true" className="h-px w-8 bg-primary" />
                {article.category}
              </Link>
              <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
                {article.title}
              </h1>
              {article.excerpt && (
                <p className="mt-6 text-xl leading-relaxed text-text-secondary">
                  {article.excerpt}
                </p>
              )}
              <p className="mt-8 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-text-secondary">
                <span className="text-text-primary">By {article.author}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={new Date(article.date).toISOString()}>
                  {formatArticleDate(article.date)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{readingMinutes(article.content)} min read</span>
              </p>
            </header>
          </div>

          {article.headerImage && (
            <div className="relative mx-auto mt-12 aspect-video max-w-5xl overflow-hidden rounded-[4px] border border-border bg-surface">
              <ArticleImage
                src={article.headerImage}
                sizes="(min-width: 1024px) 1024px, 100vw"
                priority
              />
            </div>
          )}

          <div className="mx-auto mt-14 max-w-3xl">
            {toc.length >= 2 && (
              <details
                className="group/toc mb-12 rounded-[4px] border border-border bg-surface/50"
                open
              >
                <summary className="flex cursor-pointer list-none items-center gap-2.5 p-5 eyebrow transition-colors hover:text-text-primary [&::-webkit-details-marker]:hidden">
                  <List aria-hidden="true" className="size-4 text-primary" />
                  In this article
                  <ChevronRight
                    aria-hidden="true"
                    className="ml-auto size-4 transition-transform group-open/toc:rotate-90"
                  />
                </summary>
                <ol className="space-y-2 px-5 pb-5 text-[0.9375rem]">
                  {toc.map((h) => (
                    <li
                      key={h.id}
                      className={h.level === 3 ? "pl-4" : undefined}
                    >
                      <a
                        href={`#${h.id}`}
                        className="text-text-secondary transition-colors hover:text-primary"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            <ArticleContent content={article.content} />

            {((article.tags && article.tags.length > 0) || shareUrl) && (
              <div className="mt-14 flex flex-col gap-6 border-t border-border pt-8">
                {article.tags && article.tags.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {article.tags.map((tag) => (
                      <li key={tag}>
                        <Link
                          href={tagHref(tag)}
                          className="block rounded-[3px] border border-border px-3 py-1 text-sm text-text-secondary transition-colors hover:border-text-secondary hover:text-text-primary"
                        >
                          #{tag}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {shareUrl && (
                  <ShareButtons url={shareUrl} title={article.title} />
                )}
              </div>
            )}
          </div>
        </div>
      </article>

      {(newer || older) && (
        <div className="container-page mt-16">
          <nav
            aria-label="More articles"
            className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2"
          >
            {[
              { a: older, label: "Previous article", right: false },
              { a: newer, label: "Next article", right: true },
            ].map(({ a, label, right }) =>
              a ? (
                <Link
                  key={label}
                  href={articleHref(a)}
                  className={`group rounded-[4px] border border-border p-6 transition-colors hover:border-text-secondary ${right ? "sm:col-start-2 sm:text-right" : ""}`}
                >
                  <span className="inline-flex items-center gap-2 eyebrow">
                    {!right && (
                      <ArrowLeft aria-hidden="true" className="size-4" />
                    )}
                    {label}
                    {right && (
                      <ArrowRight aria-hidden="true" className="size-4" />
                    )}
                  </span>
                  <span className="mt-2 line-clamp-2 block leading-snug font-medium text-text-primary transition-colors group-hover:text-primary">
                    {a.title}
                  </span>
                </Link>
              ) : null
            )}
          </nav>
        </div>
      )}

      {related.length > 0 && (
        <section
          aria-labelledby="keep-reading"
          className="container-page mt-24 sm:mt-32"
        >
          <h2 id="keep-reading" className="flex items-center gap-3 eyebrow">
            <span aria-hidden="true" className="h-px w-8 bg-primary" />
            Keep reading
          </h2>
          <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a._id} article={a} />
            ))}
          </div>
        </section>
      )}

      <SubscribeBand />
    </>
  )
}

/** Closing call to action: the newsletter signup on the home page. */
export function SubscribeBand() {
  return (
    <section className="container-page mt-24 pb-24 sm:mt-32 sm:pb-32">
      <div className="flex flex-col items-start gap-6 rounded-[4px] border border-border bg-surface/50 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div>
          <p className="eyebrow">Newsletter</p>
          <p className="mt-3 max-w-xl font-display text-2xl font-semibold tracking-[-0.02em] text-text-primary">
            Get new {siteConfig.name} articles in your inbox.
          </p>
        </div>
        <Link
          href={siteConfig.subscribeHref}
          className="inline-flex h-12 shrink-0 items-center rounded-[3px] bg-primary px-6 text-[0.9375rem] font-semibold text-background transition-colors hover:bg-primary-strong"
        >
          Get updates
        </Link>
      </div>
    </section>
  )
}
