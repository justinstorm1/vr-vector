import { HeroBackdrop } from "@/components/home/hero-backdrop"
import { NewsletterForm } from "@/components/home/newsletter-form"
import Link from "next/link"

import { siteConfig } from "@/lib/site-config"

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden border-b border-border"
    >
      <HeroBackdrop />

      <div className="container-page grid grid-cols-1 items-center pt-[calc(var(--header-height)+3rem)] pb-6 sm:pb-10 lg:min-h-[max(100svh,46rem)] lg:grid-cols-12 lg:pt-[var(--header-height)] lg:pb-0">
        <div className="relative z-10 lg:col-span-7">
          <p className="flex animate-fade-up items-center gap-3 eyebrow">
            <span aria-hidden="true" className="h-px w-8 bg-primary" />
            Independent VR Media
          </p>

          <h1
            id="hero-heading"
            className="mt-7 animate-fade-up text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.035em] [animation-delay:80ms] min-[400px]:text-5xl sm:text-6xl lg:text-[4.5rem] lg:leading-[0.98] xl:text-[5rem] 2xl:text-[5.5rem]"
          >
            A New Perspective{" "}
            <span className="sm:block">
              on <span className="text-primary">Virtual Reality</span>.
            </span>
          </h1>

          <p className="mt-7 max-w-[34rem] animate-fade-up text-lg leading-relaxed text-text-secondary [animation-delay:160ms] sm:text-xl sm:leading-relaxed">
            {siteConfig.description}
          </p>

          <div
            id="subscribe"
            className="mt-10 max-w-[34rem] animate-fade-up scroll-mt-32 [animation-delay:240ms]"
          >
            <p className="mb-4 flex items-start gap-2.5 text-sm font-medium text-text-primary">
              <span
                aria-hidden="true"
                className="mt-[0.4375rem] size-1.5 shrink-0 rounded-full bg-primary"
              />
              Launching soon. Get updates when VR Vector goes live.
            </p>
            <NewsletterForm />
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Your email is only used for VR Vector updates. Unsubscribe at any
              time.{" "}
              <Link
                href={siteConfig.privacyHref}
                className="text-text-primary underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
              >
                Privacy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
