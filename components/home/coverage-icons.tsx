import type { CoverageIcon as IconName } from "@/lib/coverage"

const common = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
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
          <path d="M24 7 39 15.5v17L24 41 9 32.5v-17L24 7Z" />
          <path d="M9 15.5 24 24l15-8.5M24 24v17" />
          <ellipse
            cx="16.5"
            cy="28.3"
            rx="3.4"
            ry="4.2"
            transform="rotate(-30 16.5 28.3)"
            stroke="var(--primary)"
          />
        </svg>
      )
    // Stacked planes floating in space: apps and worlds.
    case "apps":
      return (
        <svg {...common} className={className}>
          <path d="M24 26 40 33 24 40 8 33 24 26Z" opacity="0.45" />
          <path d="M24 17 40 24 24 31 8 24 24 17Z" opacity="0.75" />
          <path d="M24 8 40 15 24 22 8 15 24 8Z" stroke="var(--primary)" />
        </svg>
      )
    // Three rotation rings around a point: movement in every direction.
    case "fitness":
      return (
        <svg {...common} className={className}>
          <ellipse cx="24" cy="24" rx="16" ry="5.5" />
          <ellipse cx="24" cy="24" rx="5.5" ry="16" />
          <ellipse
            cx="24"
            cy="24"
            rx="16"
            ry="5.5"
            transform="rotate(-50 24 24)"
            stroke="var(--primary)"
          />
          <path d="m35.6 12.8 1.9-1.6.3 2.5" stroke="var(--primary)" />
          <circle cx="24" cy="24" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      )
    // A wraparound screen with the viewer at its centre.
    case "entertainment":
      return (
        <svg {...common} className={className}>
          <path d="M6 14c11-5 25-5 36 0" />
          <path d="M6 32c11 5 25 5 36 0" />
          <path d="M6 14v18M42 14v18" />
          <path d="M15 11.3v23.4M24 10.2v26.6M33 11.3v23.4" opacity="0.35" />
          <path d="M24 30 17 27M24 30l7-3" stroke="var(--primary)" />
          <circle cx="24" cy="30" r="1.6" fill="var(--primary)" stroke="none" />
        </svg>
      )
  }
}
