/**
 * Geometry for the hero backdrop: nested chevrons echoing the VR Vector
 * symbol, receding toward a vanishing point. Each chevron is RATIO times
 * the previous one, so scaling the group by RATIO loops seamlessly.
 */

export const VIEW = { width: 1600, height: 1000 } as const
export const VANISH = { x: 1180, y: 560 } as const
export const RATIO = 1.28

// Proportions of the brand symbol's outer V (200 wide, 172 tall).
const HALF_WIDTH = 100
const TOP = -86
const APEX = 86

/** Polyline points for every chevron, smallest first. */
export function chevronPoints(count = 18, start = 0.08) {
  const out: string[] = []
  for (let k = 0; k < count; k++) {
    const s = start * RATIO ** k
    const left = `${(VANISH.x - HALF_WIDTH * s).toFixed(1)},${(VANISH.y + TOP * s).toFixed(1)}`
    const apex = `${VANISH.x.toFixed(1)},${(VANISH.y + APEX * s).toFixed(1)}`
    const right = `${(VANISH.x + HALF_WIDTH * s).toFixed(1)},${(VANISH.y + TOP * s).toFixed(1)}`
    out.push(`${left} ${apex} ${right}`)
  }
  return out
}

/** Standalone SVG markup (used by the Open Graph image). */
export function chevronSvg() {
  const lines = chevronPoints()
    .map(
      (p) =>
        `<polyline points="${p}" fill="none" stroke="#00D4F0" stroke-width="1.5"/>`
    )
    .join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.width} ${VIEW.height}" width="${VIEW.width}" height="${VIEW.height}"><defs><radialGradient id="m" cx="${VANISH.x}" cy="${VANISH.y}" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.08" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="k"><rect width="100%" height="100%" fill="url(#m)"/></mask><radialGradient id="g" cx="${VANISH.x}" cy="${VANISH.y}" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#00D4F0" stop-opacity="0.16"/><stop offset="1" stop-color="#00D4F0" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><g mask="url(#k)" stroke-opacity="0.55">${lines}</g></svg>`
}
