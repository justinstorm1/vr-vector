import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { ArticleView } from "@/components/articles/article-view"
import {
  ARTICLES_PATH,
  categoryHref,
  excerptFromContent,
  FEED_PATH,
  isExternal,
  relatedArticles,
} from "@/lib/articles"
import { getPublishedArticle, getPublishedArticles } from "@/lib/convex-server"
import { cachedImageUrl } from "@/lib/images"
import { siteConfig } from "@/lib/site-config"

export const revalidate = 60

// Prerender written articles; new ones render on their first request.
export async function generateStaticParams() {
  const articles = await getPublishedArticles()
  return articles
    .filter((a) => !isExternal(a) && a.slug)
    .map((a) => ({ slug: a.slug! }))
}

export async function generateMetadata(
  props: PageProps<"/articles/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params
  const article = await getPublishedArticle(slug)
  if (!article) return { title: "Article not found" }
  const description =
    article.metaDescription ??
    article.excerpt ??
    excerptFromContent(article.content)
  const path = `${ARTICLES_PATH}/${article.slug ?? article._id}`
  return {
    title: article.title,
    description,
    authors: [{ name: article.author }],
    alternates: {
      canonical: article.canonicalUrl ?? path,
      types: { "application/rss+xml": FEED_PATH },
    },
    // The share image comes from ./opengraph-image.tsx.
    openGraph: {
      type: "article",
      siteName: siteConfig.name,
      title: article.title,
      description,
      url: path,
      publishedTime: new Date(article.date).toISOString(),
      modifiedTime: article.updatedAt
        ? new Date(article.updatedAt).toISOString()
        : undefined,
      authors: [article.author],
      section: article.category,
      tags: article.tags,
    },
    twitter: { card: "summary_large_image", title: article.title, description },
  }
}

export default async function ArticlePage(
  props: PageProps<"/articles/[slug]">
) {
  const { slug } = await props.params
  const article = await getPublishedArticle(slug)
  if (!article) notFound()

  // Imported links live on another site.
  if (isExternal(article)) redirect(article.link!)

  // Reached by id: keep a single canonical slug URL.
  if (article.slug && slug !== article.slug) {
    redirect(`${ARTICLES_PATH}/${article.slug}`)
  }

  const path = `${ARTICLES_PATH}/${article.slug ?? article._id}`
  const url = `${siteConfig.url}${path}`
  const all = await getPublishedArticles()
  const related = relatedArticles(article, all)
  // Neighbours among written articles (newest first, like `all`).
  const native = all.filter((a) => !isExternal(a))
  const position = native.findIndex((a) => a._id === article._id)
  const newer = position > 0 ? native[position - 1] : undefined
  const older = position >= 0 ? native[position + 1] : undefined
  const description =
    article.metaDescription ??
    article.excerpt ??
    excerptFromContent(article.content)

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: article.title,
      description,
      image: [
        article.headerImage
          ? cachedImageUrl(article.headerImage)
          : `${url}/opengraph-image`,
      ],
      datePublished: new Date(article.date).toISOString(),
      dateModified: new Date(article.updatedAt ?? article.date).toISOString(),
      author: [{ "@type": "Person", name: article.author }],
      publisher: {
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
        logo: {
          "@type": "ImageObject",
          url: `${siteConfig.url}/brand/symbol.svg`,
        },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      articleSection: article.category,
      keywords: article.tags?.join(", "),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Articles", `${siteConfig.url}${ARTICLES_PATH}`],
        [
          article.category,
          `${siteConfig.url}${categoryHref(article.category)}`,
        ],
        [article.title, url],
      ].map(([name, item], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item,
      })),
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ArticleView
        article={article}
        shareUrl={url}
        related={related}
        newer={newer}
        older={older}
      />
    </>
  )
}
