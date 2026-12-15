import type { Metadata } from "next"

import { siteConfig } from "@/lib/site-config"

/**
 * The site-wide share image (app/opengraph-image.tsx). Next replaces, not
 * merges, a nested `openGraph` or `twitter` object, so a page that sets its
 * own must list the image again or it shares without one.
 */
export const defaultShareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name}: ${siteConfig.tagline}`,
}

/** Title, description, canonical URL and share cards for a simple page. */
export function pageMetadata({
  title,
  description,
  path,
  alternates,
}: {
  title: string
  description: string
  path: string
  alternates?: Metadata["alternates"]
}): Metadata {
  const shareTitle = `${title} | ${siteConfig.name}`
  return {
    title,
    description,
    alternates: { canonical: path, ...alternates },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      title: shareTitle,
      description,
      url: path,
      images: [defaultShareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [defaultShareImage],
    },
  }
}
