/**
 * Central brand and site configuration.
 *
 * Most day-to-day customization happens here: links, social profiles,
 * author details and navigation. Any optional URL left as an empty string
 * is hidden from the page automatically.
 */

export const siteConfig = {
  name: "VR Vector",
  domain: "vrvector.com",
  url: "https://www.vrvector.com",
  description:
    "Independent coverage of VR hardware, immersive experiences, fitness, entertainment, and the people building what's next.",
  tagline: "A New Perspective on Virtual Reality",
  locale: "en_US",
  company: "StormXR LLC",

  author: {
    name: "Craig Storm",
    role: "Founder",
  },

  /** Contact address for the footer. Hidden when empty. */
  contactEmail: "",

  /**
   * Social profiles. Each link is hidden until a URL is added.
   * `handle` is used for Twitter / X card metadata, for example "@vrvector".
   */
  social: {
    x: { label: "X", url: "", handle: "" },
    youtube: { label: "YouTube", url: "" },
    linkedin: { label: "LinkedIn", url: "" },
  },

  subscribeHref: "/#subscribe",
  privacyHref: "/privacy",
  termsHref: "/terms",
  legalEmail: "hello@vrvector.com",
} as const

export type SiteConfig = typeof siteConfig

/** Social links that have a URL configured, in display order. */
export function configuredSocialLinks() {
  return Object.values(siteConfig.social).filter((s) => s.url.trim() !== "")
}
