/**
 * Central brand and site configuration.
 *
 * Most day-to-day customization happens here: links, social profiles,
 * author details and navigation. Any optional URL left as an empty string
 * is hidden from the page automatically.
 */

/** StormXR LLC's postal address. Matches MAILING_ADDRESS on Convex. */
const mailingAddress = ["971 US Highway 202, Suite N", "Branchburg, NJ 08876"]

export const siteConfig = {
  name: "VR Vector",
  domain: "vrvector.com",
  url: "https://www.vrvector.com",
  description:
    "Independent coverage of VR hardware, immersive experiences, fitness, entertainment, and the people building what's next.",
  tagline: "A New Perspective on Virtual Reality",
  locale: "en_US",
  company: "StormXR LLC",
  /** Postal address, shown in the legal pages and confirmation emails. */
  mailingAddress,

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
  /** VR Vector Athletics: the apparel line and every VR fitness article. */
  athleticsHref: "/athletics",
  /** The VR Vector Athletics store on Fourthwall. */
  storeUrl: "https://vr-vector-shop.fourthwall.com",
  privacyHref: "/privacy",
  termsHref: "/terms",
  legalEmail: "hello@vrvector.com",

  /**
   * DMCA designated agent (17 U.S.C. § 512(c)(2)), shown on the Terms of Use.
   * Must match the designation filed with the U.S. Copyright Office at
   * dmca.copyright.gov, which expires every three years. Any empty field is
   * hidden, but the law requires a name, address, phone number and email.
   */
  dmcaAgent: {
    name: "Copyright Agent, StormXR LLC",
    address: mailingAddress,
    phone: "",
    email: "hello@vrvector.com",
  },
  dmcaHref: "/terms#dmca",
} as const

export type SiteConfig = typeof siteConfig

/** Social links that have a URL configured, in display order. */
export function configuredSocialLinks() {
  return Object.values(siteConfig.social).filter((s) => s.url.trim() !== "")
}
