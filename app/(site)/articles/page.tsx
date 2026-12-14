import { Rss } from "lucide-react"
import type { Metadata } from "next"

import { SubscribeBand } from "@/components/articles/article-view"
import { ArticlesBrowser } from "@/components/articles/articles-browser"
import { ArticlesHero } from "@/components/articles/topic-page"
import { ARTICLES_PATH, FEED_PATH } from "@/lib/articles"
import { getPublishedArticles } from "@/lib/convex-server"
import { siteConfig } from "@/lib/site-config"

const description = `Independent coverage of VR hardware, apps and experiences, fitness and immersive entertainment from ${siteConfig.name}.`

export const metadata: Metadata = {
  title: "Articles",
  description,
  alternates: {
    canonical: ARTICLES_PATH,
    types: { "application/rss+xml": FEED_PATH },
  },
  openGraph: {
    title: `Articles | ${siteConfig.name}`,
    description,
    url: ARTICLES_PATH,
  },
}

// Articles come from Convex; refresh the prerendered page every minute.
export const revalidate = 60

export default async function ArticlesPage() {
  const articles = await getPublishedArticles()
  return (
    <>
      <ArticlesHero
        eyebrow="Articles"
        title={
          <>
            Latest from <span className="text-primary">{siteConfig.name}</span>
          </>
        }
        description={description}
      >
        <a
          href={FEED_PATH}
          className="inline-flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-text-primary"
        >
          <Rss aria-hidden="true" className="size-4" />
          RSS feed
        </a>
      </ArticlesHero>
      <div className="container-page">
        <ArticlesBrowser articles={articles} />
      </div>
      <SubscribeBand />
    </>
  )
}
