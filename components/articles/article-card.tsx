import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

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
  className,
}: {
  article: ArticleSummary
  featured?: boolean
  className?: string
}) {
  const external = isExternal(article)
  const href = articleHref(article)

  const body = (
    <>
      <div
        className={cx(
          "relative overflow-hidden rounded-[3px] border border-border bg-surface",
          featured ? "aspect-video lg:aspect-auto lg:h-full" : "aspect-video"
        )}
      >
        {article.headerImage ? (
          <ArticleImage
            src={article.headerImage}
            sizes={
              featured
                ? "(min-width: 1024px) 60vw, 100vw"
                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className="transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 bg-dots opacity-40" />
        )}
        <span className="absolute top-3 left-3 rounded-[3px] bg-background/80 px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-text-primary uppercase backdrop-blur">
          {article.category}
        </span>
      </div>

      <div
        className={cx(
          "flex flex-1 flex-col",
          featured ? "pt-5 lg:justify-center lg:p-10" : "pt-5"
        )}
      >
        <h3
          className={cx(
            "font-display font-semibold tracking-[-0.02em] text-text-primary transition-colors group-hover:text-primary",
            featured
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
              featured ? "text-lg" : "line-clamp-3"
            )}
          >
            {article.excerpt}
          </p>
        )}
        <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-text-secondary">
          <time dateTime={new Date(article.date).toISOString()}>
            {formatArticleDate(article.date)}
          </time>
          {external ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {externalSourceName(article.link)}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </span>
            </>
          ) : (
            <>
              <span aria-hidden="true">·</span>
              <span>{article.readMinutes} min read</span>
            </>
          )}
        </p>
      </div>
    </>
  )

  const classes = cx(
    "group flex flex-col outline-none",
    featured &&
      "lg:grid lg:grid-cols-[1.4fr_1fr] lg:rounded-[4px] lg:border lg:border-border lg:bg-surface/40 lg:p-2",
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
