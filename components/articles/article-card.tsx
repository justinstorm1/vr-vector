import Link from "next/link"

import { ArticleCover } from "@/components/articles/article-cover"
import { ArticleImage } from "@/components/articles/article-image"
import {
  articleHref,
  externalSourceName,
  formatArticleDate,
  isExternal,
  type ArticleSummary,
} from "@/lib/articles"
import { cx } from "@/lib/cx"

/**
 * A card for the article grids. `featured` is the wide version used for the
 * newest article on the hub.
 */
export function ArticleCard({
  article,
  featured = false,
  lead = false,
  className,
}: {
  article: ArticleSummary
  featured?: boolean
  /** Larger title and excerpt, for the lead story on the home page. */
  lead?: boolean
  className?: string
}) {
  const external = isExternal(article)
  const href = articleHref(article)

  const body = (
    <>
      <div
        className="relative aspect-video overflow-hidden rounded-[3px] border border-border bg-surface"
      >
        {article.headerImage ? (
          <ArticleImage
            src={article.headerImage}
            sizes={
              featured
                ? "(min-width: 1024px) 60vw, 100vw"
                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className="transition-opacity duration-300 group-hover:opacity-90"
          />
        ) : (
          <ArticleCover seed={article.title} />
        )}
        <span className="absolute top-3 left-3 rounded-[3px] bg-background px-2 py-0.5 text-[0.8125rem] font-medium text-text-primary">
          {article.category}
        </span>
      </div>

      <div
        className={cx(
          "flex flex-1 flex-col",
          featured ? "pt-5 lg:justify-center lg:pt-0" : "pt-5"
        )}
      >
        <h3
          className={cx(
            "font-display font-semibold tracking-[-0.02em] text-text-primary transition-colors group-hover:text-primary",
            featured || lead
              ? "text-3xl leading-tight text-balance sm:text-4xl"
              : "text-xl leading-snug"
          )}
        >
          {article.title}
        </h3>
        {article.excerpt && (
          <p
            className={cx(
              "mt-3 leading-relaxed text-text-secondary",
              featured || lead ? "text-lg" : "line-clamp-3"
            )}
          >
            {article.excerpt}
          </p>
        )}
        <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-text-secondary tabular-nums">
          <time dateTime={new Date(article.date).toISOString()}>
            {formatArticleDate(article.date)}
          </time>
          <span className="text-text-secondary/75">
            {external
              ? `via ${externalSourceName(article.link)}`
              : `${article.readMinutes} min read`}
          </span>
        </p>
      </div>
    </>
  )

  const classes = cx(
    "group flex flex-col",
    featured && "lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10",
    className
  )

  return external ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
    >
      {body}
      <span className="sr-only">
        {" "}
        (opens {externalSourceName(article.link)})
      </span>
    </a>
  ) : (
    <Link href={href} className={classes}>
      {body}
    </Link>
  )
}
