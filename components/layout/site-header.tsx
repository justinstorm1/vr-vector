"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { Logo } from "@/components/brand/logo"
import { ARTICLES_PATH } from "@/lib/articles"
import { cx } from "@/lib/cx"
import { siteConfig } from "@/lib/site-config"

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const onArticles = pathname.startsWith(ARTICLES_PATH)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        scrolled
          ? "border-border/80 bg-background/85 backdrop-blur-md"
          : "border-transparent bg-background/30"
      )}
    >
      <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-4 sm:gap-6">
        <Link href="/" className="-m-1 shrink-0 p-1">
          <Logo priority className="w-[124px] sm:w-[158px] md:w-[210px]" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-7">
          <Link
            href={ARTICLES_PATH}
            aria-current={onArticles ? "page" : undefined}
            className={cx(
              "text-sm font-medium transition-colors",
              onArticles
                ? "text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            Articles
          </Link>
          <Link
            href={siteConfig.subscribeHref}
            className="inline-flex h-9 items-center rounded-[3px] border border-primary/50 px-3 text-sm font-medium whitespace-nowrap text-primary transition-colors hover:border-primary hover:bg-primary hover:text-background sm:px-4"
          >
            Get Updates
          </Link>
        </nav>
      </div>
    </header>
  )
}
