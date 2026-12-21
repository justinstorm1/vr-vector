import { siteConfig } from "@/lib/site-config"

/** Images uploaded to Convex file storage (allowed in next.config.ts). */
export function isConvexFile(src: string) {
  try {
    return new URL(src).hostname.endsWith(".convex.cloud")
  } catch {
    return false
  }
}

/**
 * A Convex image through the site's own image optimizer, so feed readers,
 * crawlers and the OG renderer get a resized copy from the CDN cache instead
 * of downloading the original from Convex (billed as file egress) every
 * time. Other URLs pass through. `width` must be an optimizer size. Pass
 * `origin: ""` for a relative URL in on-page markup (works on any host).
 */
export function cachedImageUrl(
  src: string,
  width = 1200,
  origin: string = siteConfig.url
) {
  if (!isConvexFile(src)) return src
  return `${origin}/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`
}
