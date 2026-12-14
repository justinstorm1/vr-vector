import { Hero } from "@/components/home/hero"
import { WhatsComing } from "@/components/home/whats-coming"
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

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <WhatsComing />
    </>
  )
}
