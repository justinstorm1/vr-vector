import { ArrowLeft, Rss } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { ArticlesBrowser } from "@/components/articles/articles-browser"
import { SubscribeBand } from "@/components/articles/article-view"
import {
  ARTICLES_PATH,
  categoryHref,
  FEED_PATH,
  slugify,
  tagHref,
  type ArticleSummary,
} from "@/lib/articles"
import { getPublishedArticles } from "@/lib/convex-server"
import { siteConfig } from "@/lib/site-config"

export type TopicKind = "category" | "tag"

type Topic = { kind: TopicKind; name: string; articles: ArticleSummary[] }

const namesOf = (kind: TopicKind, a: ArticleSummary) =>
  kind === "category" ? [a.category] : (a.tags ?? [])

/** Every category or tag with at least one published article, by slug. */
export async function getTopics(kind: TopicKind) {
  const topics = new Map<string, Topic>()
  for (const a of await getPublishedArticles()) {
    for (const name of namesOf(kind, a)) {
      const slug = slugify(name)
      if (!slug) continue
      const topic = topics.get(slug) ?? { kind, name, articles: [] }
      topic.articles.push(a)
      topics.set(slug, topic)
    }
  }
  return topics
}

export const topicHref = (kind: TopicKind, name: string) =>
  kind === "category" ? categoryHref(name) : tagHref(name)

const titleOf = (topic: Pick<Topic, "kind" | "name">) =>
  topic.kind === "category" ? topic.name : `#${topic.name}`

export async function topicMetadata(
  kind: TopicKind,
  slug: string
): Promise<Metadata> {
  const topic = (await getTopics(kind)).get(slug)
  if (!topic) return { title: "Not found" }
  const count = topic.articles.length
  const description = `${count} ${count === 1 ? "article" : "articles"} on ${topic.name} from ${siteConfig.name}.`
  const path = topicHref(kind, topic.name)
  return {
    title: titleOf(topic),
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": FEED_PATH },
    },
    openGraph: { title: titleOf(topic), description, url: path },
  }
}

/** Page heading shared by the hub and the topic pages. */
export function ArticlesHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: React.ReactNode
  description: string
  children?: React.ReactNode
}) {
  return (
    <div className="container-page pt-[calc(var(--header-height)+4rem)] pb-12 sm:pb-16">
      <p className="flex items-center gap-3 eyebrow">
        <span aria-hidden="true" className="h-px w-8 bg-primary" />
        {eyebrow}
      </p>
      <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
        {description}
      </p>
      {children && <div className="mt-8">{children}</div>}
    </div>
  )
}

const outlineButton =
  "inline-flex h-11 items-center gap-2 rounded-[3px] border border-border px-4 text-sm font-medium text-text-primary transition-colors hover:border-text-secondary"

/** A category or tag page: every published article filed under it. */
function TopicPage({ topic, others }: { topic: Topic; others: Topic[] }) {
  const count = topic.articles.length
  return (
    <>
      <ArticlesHero
        eyebrow={topic.kind === "category" ? "Category" : "Tag"}
        title={titleOf(topic)}
        description={`${count} ${count === 1 ? "article" : "articles"} from ${siteConfig.name}.`}
      >
        <div className="flex flex-wrap gap-3">
          <Link href={ARTICLES_PATH} className={outlineButton}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            All articles
          </Link>
          <a href={FEED_PATH} className={outlineButton}>
            <Rss aria-hidden="true" className="size-4" />
            RSS feed
          </a>
        </div>
      </ArticlesHero>

      <div className="container-page">
        <ArticlesBrowser articles={topic.articles} filters={false} />

        {others.length > 0 && (
          <nav
            aria-label={
              topic.kind === "category" ? "Other categories" : "Other tags"
            }
            className="mt-20 border-t border-border pt-10"
          >
            <h2 className="eyebrow">
              {topic.kind === "category" ? "More categories" : "More tags"}
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {others.map((o) => (
                <li key={o.name}>
                  <Link
                    href={topicHref(o.kind, o.name)}
                    className="block rounded-[3px] border border-border px-3.5 py-1.5 text-sm text-text-secondary transition-colors hover:border-text-secondary hover:text-text-primary"
                  >
                    {titleOf(o)}{" "}
                    <span className="opacity-60">{o.articles.length}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <SubscribeBand />
    </>
  )
}

/** Shared body of the category and tag routes. */
export async function renderTopic(kind: TopicKind, slug: string) {
  const topics = await getTopics(kind)
  const topic = topics.get(slug)
  if (!topic) return null
  const others = [...topics.values()]
    .filter((t) => t !== topic)
    .sort((a, b) => b.articles.length - a.articles.length)
    .slice(0, 24)
  return <TopicPage topic={topic} others={others} />
}
