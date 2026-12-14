/**
 * Coverage areas. The `slug` is reserved for future category pages
 * (for example /coverage/hardware) so links stay stable as the site grows.
 */

export type CoverageIcon = "hardware" | "apps" | "fitness" | "entertainment"

export interface CoverageArea {
  slug: string
  title: string
  description: string
  icon: CoverageIcon
}

export const coverageAreas: CoverageArea[] = [
  {
    slug: "hardware",
    title: "Hardware",
    description:
      "Headsets, accessories, and the technology behind immersive experiences.",
    icon: "hardware",
  },
  {
    slug: "apps-and-experiences",
    title: "Apps & Experiences",
    description:
      "Independent reviews, hands-on impressions, and discoveries from across the VR ecosystem.",
    icon: "apps",
  },
  {
    slug: "vr-fitness",
    title: "VR Fitness",
    description:
      "The apps, equipment, and experiences changing the way we work out.",
    icon: "fitness",
  },
  {
    slug: "immersive-entertainment",
    title: "Immersive Entertainment",
    description:
      "Concerts, sports, film, travel, and new ways to experience the world.",
    icon: "entertainment",
  },
]
