/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain <img>, not next/image */
import "server-only"

import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { chevronSvg } from "@/lib/visual/chevrons"

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = "image/png"

const dataUri = (bytes: Buffer | ArrayBuffer, type: string) =>
  `data:${type};base64,${Buffer.from(bytes as ArrayBuffer).toString("base64")}`

/** Fetches an image for the OG card, or undefined if it can't be used. */
async function loadBackground(url: string | undefined) {
  if (!url) return undefined
  try {
    const res = await fetch(url, {
      // The OG renderer reads PNG and JPEG, not WebP or AVIF.
      headers: { accept: "image/png,image/jpeg" },
      signal: AbortSignal.timeout(5000),
    })
    const type = res.headers.get("content-type") ?? ""
    if (!res.ok || !/^image\/(png|jpe?g)/.test(type)) return undefined
    return dataUri(await res.arrayBuffer(), type)
  } catch {
    return undefined
  }
}

/** A 1200×630 share card in the site's style, for articles and topics. */
export async function renderArticleOg({
  eyebrow,
  title,
  meta,
  background,
}: {
  /** Category, shown above the title. */
  eyebrow: string
  title: string
  /** Short facts under the title (author, date), spaced apart, no dots. */
  meta?: string[]
  /** Header image URL, shown dimmed behind the text. */
  background?: string
}) {
  const [semibold, medium, logo, bg] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-Medium.ttf")),
    readFile(join(process.cwd(), "public/brand/vr-vector.svg")),
    loadBackground(background),
  ])
  const markWidth = 260
  const markHeight = Math.round((markWidth * 172) / 930)
  const titleSize = title.length > 80 ? 52 : title.length > 50 ? 62 : 72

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
      {bg ? (
        <img
          src={bg}
          width={1200}
          height={630}
          alt=""
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            objectFit: "cover",
          }}
        />
      ) : (
        <img
          src={dataUri(Buffer.from(chevronSvg()), "image/svg+xml")}
          width={1008}
          height={630}
          alt=""
          style={{ position: "absolute", right: -180, top: 0 }}
        />
      )}
      {bg && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            // The renderer ignores `inset`, so the size is set explicitly.
            background:
              "linear-gradient(90deg, rgba(8,13,22,0.95) 0%, rgba(8,13,22,0.88) 60%, rgba(8,13,22,0.74) 100%)",
          }}
        />
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          width: "100%",
        }}
      >
        <img
          src={dataUri(logo, "image/svg+xml")}
          width={markWidth}
          height={markHeight}
          alt=""
        />
        <div
          style={{ display: "flex", flexDirection: "column", maxWidth: 980 }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 500,
              color: "#00D4F0",
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: titleSize,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: -2,
              color: "#F4F7FB",
            }}
          >
            {title}
          </div>
          {meta && meta.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: 28,
                marginTop: 28,
                fontSize: 24,
                fontWeight: 500,
                color: "#98A6BA",
              }}
            >
              {meta.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Space Grotesk", data: semibold, style: "normal", weight: 600 },
        { name: "Space Grotesk", data: medium, style: "normal", weight: 500 },
      ],
    }
  )
}
