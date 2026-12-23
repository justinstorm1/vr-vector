import { ArrowDown, ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"

import { SubscribeBand } from "@/components/articles/article-view"
import { ArticlesBrowser } from "@/components/articles/articles-browser"
import { Logo } from "@/components/brand/logo"
import { isFitnessArticle } from "@/lib/articles"
import { getPublishedArticles } from "@/lib/convex-server"
import { pageMetadata } from "@/lib/metadata"
import { siteConfig } from "@/lib/site-config"

const description =
  "Your source for VR fitness news, reviews, and insights, featuring an exclusive collection of VR-inspired athletic apparel."

export const metadata: Metadata = pageMetadata({
  title: "VR Vector Athletics",
  description,
  path: siteConfig.athleticsHref,
})

// Articles come from Convex; refresh the prerendered page every minute.
export const revalidate = 60

export default async function AthleticsPage() {
  const articles = (await getPublishedArticles()).filter(isFitnessArticle)
  const count = articles.length

  return (
    <>
      <section className="container-page flex flex-col items-center pt-[calc(var(--header-height)+4rem)] pb-16 text-center sm:pb-20">
        <h1>
          <Logo
            variant="athletics"
            priority
            className="w-[200px] sm:w-[260px]"
          />
        </h1>
        <p className="mt-10 max-w-xl text-lg leading-relaxed text-text-secondary">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="#fitness"
            className="inline-flex h-12 pressable items-center gap-2 rounded-[3px] border border-border px-6 text-[0.9375rem] font-medium text-text-primary hover:border-text-secondary"
          >
            VR fitness articles
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
          <a
            href={siteConfig.storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 pressable items-center gap-2 rounded-[3px] bg-primary px-6 text-[0.9375rem] font-semibold text-background hover:bg-primary-strong"
          >
            Shop the store
            <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </section>

      <section
        id="fitness"
        aria-labelledby="fitness-heading"
        className="container-page scroll-mt-[calc(var(--header-height)+2rem)] border-t border-border pt-16 sm:pt-20"
      >
        <h2
          id="fitness-heading"
          className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
        >
          VR Fitness
        </h2>
        <p className="mt-4 mb-10 max-w-2xl leading-relaxed text-text-secondary">
          {count > 0
            ? `${count} ${count === 1 ? "article" : "articles"} on the apps, equipment, and experiences changing the way we work out.`
            : "The apps, equipment, and experiences changing the way we work out."}
        </p>
        <ArticlesBrowser articles={articles} filters={false} />
      </section>

      <SubscribeBand />
    </>
  )
}
