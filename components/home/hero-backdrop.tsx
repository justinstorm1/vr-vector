import {
  RATIO,
  VANISH,
  VIEW,
  chevronEdgeFade,
  chevronPoints,
} from "@/lib/visual/chevrons"

/**
 * Decorative hero background: nested chevrons from the VR Vector symbol
 * receding toward a vanishing point, with a soft glow. A slow zoom by
 * exactly RATIO loops seamlessly; it stops under prefers-reduced-motion.
 * A fixed chevron-shaped fade dissolves the outermost chevron just before
 * the loop resets it.
 */
export function HeroBackdrop() {
  const origin = `${VANISH.x}px ${VANISH.y}px`
  const edge = chevronEdgeFade()
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 mask-eased opacity-60 lg:opacity-100"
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
          {(["left", "right"] as const).map((side) => (
            <linearGradient
              key={side}
              id={`hero-edge-${side}`}
              gradientUnits="userSpaceOnUse"
              {...edge[side]}
            >
              {edge.stops.map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  stopColor="#fff"
                  stopOpacity={stop.opacity.toFixed(3)}
                />
              ))}
            </linearGradient>
          ))}
          <mask
            id="hero-edge"
            maskUnits="userSpaceOnUse"
            x={-VIEW.width}
            y={-VIEW.height}
            width={VIEW.width * 3}
            height={VIEW.height * 3}
          >
            <rect
              x={-VIEW.width}
              y={-VIEW.height}
              width={VIEW.width + VANISH.x}
              height={VIEW.height * 3}
              fill="url(#hero-edge-left)"
            />
            <rect
              x={VANISH.x}
              y={-VIEW.height}
              width={VIEW.width * 2}
              height={VIEW.height * 3}
              fill="url(#hero-edge-right)"
            />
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
          <g mask="url(#hero-edge)">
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
        </g>
      </svg>
    </div>
  )
}
