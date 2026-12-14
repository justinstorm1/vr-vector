import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { siteConfig } from "@/lib/site-config"
import { chevronSvg } from "@/lib/visual/chevrons"

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage() {
  const [semibold, medium, logo] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-Medium.ttf")),
    readFile(join(process.cwd(), "public/brand/vr-vector.svg")),
  ])
  const svgDataUri = (svg: Buffer) =>
    `data:image/svg+xml;base64,${svg.toString("base64")}`

  // Brand kit lockup at its original proportions (930 x 172).
  const markWidth = 340
  const markHeight = Math.round((markWidth * 172) / 930)

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#080D16",
        fontFamily: "Space Grotesk",
      }}
    >
      <img
        src={svgDataUri(Buffer.from(chevronSvg()))}
        width={1008}
        height={630}
        alt=""
        style={{ position: "absolute", right: -180, top: 0 }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          width: "100%",
        }}
      >
        <img
          src={svgDataUri(logo)}
          width={markWidth}
          height={markHeight}
          alt=""
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 20,
              fontWeight: 500,
              letterSpacing: 3,
              color: "#98A6BA",
            }}
          >
            <div style={{ width: 36, height: 2, background: "#00D4F0" }} />
            INDEPENDENT VR MEDIA · COMING SOON
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 28,
              fontSize: 84,
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: -3,
              color: "#F4F7FB",
            }}
          >
            <span>A New Perspective</span>
            <span style={{ display: "flex" }}>
              on&nbsp;<span style={{ color: "#00D4F0" }}>Virtual Reality</span>.
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Space Grotesk", data: semibold, style: "normal", weight: 600 },
        { name: "Space Grotesk", data: medium, style: "normal", weight: 500 },
      ],
    }
  )
}
