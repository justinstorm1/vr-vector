import Image from "next/image"

import { cx } from "@/lib/cx"

/**
 * Brand kit marks, used as supplied (all lettering is outlined).
 * Never recreate the wordmark in a font or place another icon beside it.
 */
const marks = {
  // Compact header lockup: 25% smaller symbol, tighter gap.
  header: {
    src: "/brand/header.svg",
    width: 865,
    height: 129,
    alt: "VR Vector",
  },
  // Original proportions.
  full: {
    src: "/brand/vr-vector.svg",
    width: 930,
    height: 172,
    alt: "VR Vector",
  },
  symbol: {
    src: "/brand/symbol.svg",
    width: 200,
    height: 172,
    alt: "VR Vector",
  },
  athletics: {
    src: "/brand/athletics.svg",
    width: 690,
    height: 520,
    alt: "VR Vector Athletics",
  },
} as const

interface LogoProps {
  variant?: keyof typeof marks
  className?: string
  /** Set to "" when a parent element already provides the accessible name. */
  alt?: string
  priority?: boolean
}

export function Logo({
  variant = "header",
  className,
  alt,
  priority,
}: LogoProps) {
  const mark = marks[variant]
  return (
    <Image
      src={mark.src}
      width={mark.width}
      height={mark.height}
      alt={alt ?? mark.alt}
      priority={priority}
      unoptimized
      className={cx("h-auto", className)}
    />
  )
}
