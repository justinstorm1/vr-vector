import { RATIO, VANISH, VIEW, chevronPoints } from "@/lib/visual/chevrons"

/**
 * Decorative hero background: nested chevrons from the VR Vector symbol
 * receding toward a vanishing point, with a soft glow. A slow zoom by
 * exactly RATIO loops seamlessly; it stops under prefers-reduced-motion.
 */
export function HeroBackdrop() {
  const origin = `${VANISH.x}px ${VANISH.y}px`
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,transparent_5%,black_55%)] opacity-60 lg:[mask-image:linear-gradient(to_right,transparent_30%,black_65%)] lg:opacity-100"
    >
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        preserveAspectRatio="xMaxYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient
            id="hero-fade"
            cx={VANISH.x}
            cy={VANISH.y}
            r="900"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.08" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hero-mask">
            <rect width="100%" height="100%" fill="url(#hero-fade)" />
          </mask>
          <radialGradient
            id="hero-glow"
            cx={VANISH.x}
            cy={VANISH.y}
            r="460"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="var(--primary)" stopOpacity="0.14" />
            <stop
              offset="0.6"
              stopColor="var(--secondary)"
              stopOpacity="0.04"
            />
            <stop offset="1" stopColor="var(--secondary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#hero-glow)" />

        <g mask="url(#hero-mask)">
          <g
            className="animate-chevron-zoom"
            style={
              {
                transformOrigin: origin,
                transformBox: "view-box",
                "--chevron-ratio": RATIO,
              } as React.CSSProperties
            }
            fill="none"
            stroke="var(--primary)"
            strokeOpacity="0.5"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          >
            {chevronPoints().map((points) => (
              <polyline
                key={points}
                points={points}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}
