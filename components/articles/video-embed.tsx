"use client"

import { Play } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { siteConfig } from "@/lib/site-config"

const providers = {
  youtube: "YouTube",
  vimeo: "Vimeo",
} as const

/**
 * The most private form of a stored embed URL: YouTube's no-cookie player,
 * and Vimeo with "do not track" on. `play` starts the video once loaded.
 */
function playerUrl(src: string, play: boolean) {
  const url = new URL(src)
  if (url.hostname.endsWith("youtube.com")) {
    url.hostname = "www.youtube-nocookie.com"
  }
  if (url.hostname === "player.vimeo.com") url.searchParams.set("dnt", "1")
  if (play) url.searchParams.set("autoplay", "1")
  return url.toString()
}

/**
 * A YouTube or Vimeo video that loads only when the reader presses play,
 * so the page contacts no video provider (and sets none of its cookies)
 * until then. Nothing, not even the thumbnail, comes from the provider
 * before that click.
 */
export function VideoEmbed({
  src,
  variant,
  title,
}: {
  src: string
  variant: keyof typeof providers
  title: string
}) {
  const [playing, setPlaying] = useState(false)
  const provider = providers[variant]

  if (playing) {
    return (
      <div className="aspect-video overflow-hidden rounded-[4px]">
        <iframe
          src={playerUrl(src, true)}
          title={title}
          className="size-full"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <div className="relative flex aspect-video flex-col items-center justify-center gap-4 overflow-hidden rounded-[4px] border border-border bg-surface p-6 text-center">
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="group flex flex-col items-center gap-3 text-text-primary after:absolute after:inset-0"
      >
        <span className="flex size-16 pressable items-center justify-center rounded-full bg-primary text-background group-hover:bg-primary-strong">
          <Play aria-hidden="true" className="ml-1 size-7 fill-current" />
        </span>
        <span className="text-base font-medium">
          Play video<span className="sr-only">: {title}</span>
        </span>
      </button>
      <p className="relative z-10 m-0 max-w-sm text-sm leading-relaxed text-text-secondary">
        Plays from {provider}, which may set cookies and receive your IP
        address. See our{" "}
        <Link href={siteConfig.privacyHref}>Privacy Policy</Link>.
      </p>
    </div>
  )
}
