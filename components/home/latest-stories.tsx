import Link from "next/link"

import { ArticleCard } from "@/components/articles/article-card"
import { ArticleCover } from "@/components/articles/article-cover"
import { ArticleImage } from "@/components/articles/article-image"
import {
  ARTICLES_PATH,
  articleHref,
  externalSourceName,
  formatArticleDate,
  isExternal,
  type ArticleSummary,
} from "@/lib/articles"

const ROWS = 3

/** One story as a row: category, title and meta beside a small picture. */
function StoryRow({ article }: { article: ArticleSummary }) {
  const external = isExternal(article)
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="label block">{article.category}</span>
        <span className="mt-1.5 block font-display text-lg leading-snug font-medium text-text-primary transition-colors group-hover:text-primary">
          {article.title}
        </span>
        <span className="mt-2 flex flex-wrap gap-x-4 text-sm text-text-secondary/75 tabular-nums">
          <time dateTime={new Date(article.date).toISOString()}>
            {formatArticleDate(article.date)}
          </time>
          {external && <span>via {externalSourceName(article.link)}</span>}
        </span>
      </span>
      <span className="relative hidden aspect-video w-32 shrink-0 overflow-hidden rounded-[3px] border border-border bg-surface sm:block">
        {article.headerImage ? (
          <ArticleImage src={article.headerImage} sizes="128px" />
        ) : (
          <ArticleCover seed={article.title} />
        )}
      </span>
    </>
  )
  const classes = "group flex items-start gap-6 py-5"

  return external ? (
    <a
      href={articleHref(article)}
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
    <Link href={articleHref(article)} className={classes}>
      {body}
    </Link>
  )
}

/** The newest story large, the next few as rows beside it. */
export function LatestStories({ articles }: { articles: ArticleSummary[] }) {
  const [lead, ...rest] = articles
  if (!lead) return null
  const rows = rest.slice(0, ROWS)

  return (
    <section
      aria-labelledby="latest-heading"
      className="border-b border-border py-20 sm:py-24"
    >
      <div className="container-page">
        <div className="flex items-baseline justify-between gap-6">
          <h2
            id="latest-heading"
            className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            Latest
          </h2>
          <Link
            href={ARTICLES_PATH}
            className="link-underline text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            All {articles.length} articles
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
          <ArticleCard article={lead} lead className="min-w-0 lg:col-span-7" />
          {rows.length > 0 && (
            <ol className="min-w-0 self-start divide-y divide-border border-y border-border lg:col-span-5">
              {rows.map((a) => (
                <li key={a._id}>
                  <StoryRow article={a} />
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}
