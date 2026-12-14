import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { siteConfig } from "@/lib/site-config"

export function LegalPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <article className="container-page pt-[calc(var(--header-height)+4rem)] pb-24 sm:pb-32">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 eyebrow">
          <span aria-hidden="true" className="h-px w-8 bg-primary" />
          Legal
        </p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-sm text-text-secondary">
          Last updated <time dateTime="2026-12-14">December 14, 2026</time>
        </p>
        <div className="mt-10 space-y-8 text-lg leading-[1.75] text-text-secondary [&_a]:text-text-primary [&_a]:no-underline [&_a]:decoration-primary [&_a]:underline-offset-4 [&_a:hover]:underline [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:tracking-[-0.01em] [&_h2]:text-text-primary">
          {children}
          <section>
            <h2>Contact us</h2>
            <p>
              Email {siteConfig.company} at{" "}
              <a href={`mailto:${siteConfig.legalEmail}`}>
                {siteConfig.legalEmail}
              </a>{" "}
              with questions about {siteConfig.name}. Please include the page
              link if your question concerns a particular article.
            </p>
          </section>
        </div>
        <Link
          href="/"
          className="mt-14 inline-flex items-center gap-2 font-medium text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="link-underline">Back to {siteConfig.name}</span>
        </Link>
      </div>
    </article>
  )
}
