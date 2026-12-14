import { formatArticleDate, isExternal } from "@/lib/articles"
import { getPublishedArticle, getPublishedArticles } from "@/lib/convex-server"
import { cachedImageUrl } from "@/lib/images"
import { ogContentType, ogSize, renderArticleOg } from "@/lib/og"
import { siteConfig } from "@/lib/site-config"

export const alt = `${siteConfig.name} article`
export const size = ogSize
export const contentType = ogContentType
// Bots request share images constantly, so rebuild at most daily.
export const revalidate = 86400

export async function generateStaticParams() {
  const articles = await getPublishedArticles()
  return articles
    .filter((a) => !isExternal(a) && a.slug)
    .map((a) => ({ slug: a.slug! }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const article = await getPublishedArticle(slug)
  if (!article) {
    return renderArticleOg({ eyebrow: "Articles", title: siteConfig.name })
  }
  return renderArticleOg({
    eyebrow: article.category,
    title: article.title,
    subtitle: `By ${article.author} · ${formatArticleDate(article.date)}`,
    background: article.headerImage && cachedImageUrl(article.headerImage),
  })
}
