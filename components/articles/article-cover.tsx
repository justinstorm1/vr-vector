/**
 * Cover for articles without a header image: nested chevrons from the
 * VR Vector symbol receding to a vanishing point, the same figure as the
 * home hero. The point shifts with the article's title, so a row of
 * imageless cards does not repeat one picture.
 */

const SCALES = [0.12, 0.2, 0.32, 0.5, 0.78, 1.2, 1.85]

function hash(text: string) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function ArticleCover({ seed }: { seed: string }) {
  const h = hash(seed)
  // Vanishing point within the 160 x 90 frame.
  const x = 48 + (h % 64)
  const y = 34 + ((h >> 6) % 16)

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 90"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      {SCALES.map((s, i) => (
        <polyline
          key={s}
          points={`${x - 100 * s},${y - 86 * s} ${x},${y + 86 * s} ${x + 100 * s},${y - 86 * s}`}
          fill="none"
          stroke={i === 2 ? "var(--primary)" : "var(--text-secondary)"}
          strokeOpacity={i === 2 ? 0.9 : 0.42 - i * 0.04}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
