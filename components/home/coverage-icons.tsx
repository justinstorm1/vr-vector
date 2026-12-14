import type { CoverageIcon as IconName } from "@/lib/coverage"

const common = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
}

/** Minimal geometric line icons for each coverage area. */
export function CoverageIcon({
  name,
  className,
}: {
  name: IconName
  className?: string
}) {
  switch (name) {
    // Wireframe solid with a lens: the physical device, abstracted.
    case "hardware":
      return (
        <svg {...common} className={className}>
          <path d="M24 7 39 15.5v17L24 41 9 32.5v-17Z" />
          <path d="M9 15.5 24 24l15-8.5M24 24v17" />
          <ellipse
            cx="16.5"
            cy="28"
            rx="3.2"
            ry="4"
            transform="rotate(-30 16.5 28)"
            stroke="var(--primary)"
          />
        </svg>
      )
    // Stacked planes floating in space: apps and worlds.
    case "apps":
      return (
        <svg {...common} className={className}>
          <path d="M8 32 24 40 40 32" opacity="0.65" />
          <path d="M8 24 24 32 40 24" />
          <path d="M24 8 40 16 24 24 8 16Z" stroke="var(--primary)" />
        </svg>
      )
    // Three rotation rings around a point: movement in every direction.
    case "fitness":
      return (
        <svg {...common} className={className}>
          <ellipse
            cx="24"
            cy="24"
            rx="17"
            ry="6"
            transform="rotate(60 24 24)"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="17"
            ry="6"
            transform="rotate(-60 24 24)"
          />
          <ellipse cx="24" cy="24" rx="17" ry="6" stroke="var(--primary)" />
          <circle cx="24" cy="24" r="2" fill="currentColor" stroke="none" />
        </svg>
      )
    // A panoramic screen with a central play button.
    case "entertainment":
      return (
        <svg {...common} className={className}>
          <path d="M7 14Q24 6 41 14V34Q24 42 7 34Z" />
          <path d="M16 11v26M32 11v26" opacity="0.45" />
          <path
            d="M21 19 29 24 21 29Z"
            fill="var(--primary)"
            stroke="var(--primary)"
          />
        </svg>
      )
  }
}
