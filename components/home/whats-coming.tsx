import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { CoverageIcon } from "@/components/home/coverage-icons"
import { coverageAreas } from "@/lib/coverage"
import { siteConfig } from "@/lib/site-config"

/** The four areas VR Vector covers, then the Athletics apparel teaser. */
export function WhatsComing() {
  return (
    <section
      aria-labelledby="coming-heading"
      className="py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <h2
          id="coming-heading"
          className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
        >
          What we cover
        </h2>

        <ul className="mt-10 grid grid-cols-1 gap-px border-y border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
          {coverageAreas.map((area) => (
            <li
              key={area.slug}
              className="flex gap-5 bg-background py-8 sm:px-6 sm:py-9 sm:odd:pl-0 xl:px-8 xl:first:pl-0 xl:odd:pl-8"
            >
              <CoverageIcon
                name={area.icon}
                className="size-10 shrink-0 text-text-primary"
              />
              <div>
                <h3 className="text-lg font-medium tracking-[-0.01em]">
                  {area.title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-text-secondary">
                  {area.description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-20 flex flex-col items-center text-center sm:mt-24">
          <Link href={siteConfig.athleticsHref} className="-m-2 p-2">
            <Logo variant="athletics" className="w-[180px] sm:w-[220px]" />
          </Link>
          <p className="mt-8 max-w-md leading-relaxed text-text-secondary">
            Your source for VR fitness news, reviews, and insights, featuring an
            exclusive collection of VR-inspired athletic apparel.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={siteConfig.athleticsHref}
              className="inline-flex h-11 pressable items-center rounded-[3px] border border-border px-5 text-sm font-medium text-text-primary hover:border-text-secondary"
            >
              Explore Athletics
            </Link>
            <a
              href={siteConfig.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 pressable items-center gap-2 rounded-[3px] bg-primary px-5 text-sm font-semibold text-background hover:bg-primary-strong"
            >
              Shop the store
              <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
