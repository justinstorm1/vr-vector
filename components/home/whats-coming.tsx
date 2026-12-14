import { Logo } from "@/components/brand/logo"
import { CoverageIcon } from "@/components/home/coverage-icons"
import { coverageAreas } from "@/lib/coverage"

/** Compact preview of what VR Vector will cover once it launches. */
export function WhatsComing() {
  return (
    <section
      aria-labelledby="coming-heading"
      className="py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <h2 id="coming-heading" className="flex items-center gap-3 eyebrow">
          <span aria-hidden="true" className="h-px w-8 bg-primary" />
          What&apos;s Coming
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
          <Logo variant="athletics" className="w-[180px] sm:w-[220px]" />
          <p className="mt-8 max-w-md leading-relaxed text-text-secondary">
            Performance-inspired apparel for people who move in virtual worlds.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 border border-border px-3 py-1.5 text-[0.6875rem] font-semibold tracking-[0.16em] text-text-secondary uppercase">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary"
            />
            Coming Soon
          </p>
        </div>
      </div>
    </section>
  )
}
