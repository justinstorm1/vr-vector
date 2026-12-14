"use client"

import { Check, Link2, Mail, Share2 } from "lucide-react"
import { useState, useSyncExternalStore } from "react"

const pill =
  "inline-flex h-9 items-center gap-2 rounded-[3px] border border-border px-3 text-sm text-text-secondary transition-colors hover:border-text-secondary hover:text-text-primary"

const noopSubscribe = () => () => {}

/** Share links for an article, plus copy-link and the native share sheet. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  // The native share sheet exists only in some browsers, never on the server.
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false
  )

  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const networks = [
    { name: "X", href: `https://x.com/intent/post?url=${u}&text=${t}` },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
  ]

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link:", url)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="eyebrow">Share</span>
      <ul className="flex flex-wrap gap-2">
        {networks.map((n) => (
          <li key={n.name}>
            <a
              href={n.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share on ${n.name}`}
              className={pill}
            >
              {n.name}
            </a>
          </li>
        ))}
        <li>
          <a
            href={`mailto:?subject=${t}&body=${encodeURIComponent(`${title}\n\n${url}`)}`}
            aria-label="Share by email"
            className={pill}
          >
            <Mail aria-hidden="true" className="size-4" />
          </a>
        </li>
        <li>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Link copied" : "Copy link"}
            className={pill}
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4 text-primary" />
            ) : (
              <Link2 aria-hidden="true" className="size-4" />
            )}
            <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
          </button>
        </li>
        {canShare && (
          <li>
            <button
              type="button"
              onClick={() => navigator.share({ title, url }).catch(() => {})}
              aria-label="More sharing options"
              className={pill}
            >
              <Share2 aria-hidden="true" className="size-4" />
            </button>
          </li>
        )}
      </ul>
    </div>
  )
}
