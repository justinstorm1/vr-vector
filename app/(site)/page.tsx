import { Hero } from "@/components/home/hero"
import { LatestStories } from "@/components/home/latest-stories"
import { WhatsComing } from "@/components/home/whats-coming"
import { getPublishedArticles } from "@/lib/convex-server"
import { configuredSocialLinks, siteConfig } from "@/lib/site-config"

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}/brand/symbol.svg`,
      founder: { "@type": "Person", name: siteConfig.author.name },
      parentOrganization: { "@type": "Organization", name: siteConfig.company },
      sameAs: configuredSocialLinks().map((s) => s.url),
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      description: siteConfig.description,
      publisher: { "@id": `${siteConfig.url}/#organization` },
      inLanguage: "en-US",
    },
  ],
}

// Articles come from Convex; refresh the prerendered page every minute.
export const revalidate = 60

export default async function HomePage() {
  const articles = await getPublishedArticles()
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <LatestStories articles={articles} />
      <WhatsComing />
    </>
  )
}
