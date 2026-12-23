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

      <div className="container-page grid grid-cols-1 items-center pt-[calc(var(--header-height)+3.5rem)] pb-12 sm:pb-16 lg:min-h-[max(86svh,40rem)] lg:grid-cols-12 lg:pt-[var(--header-height)] lg:pb-0">
        <div className="relative z-10 min-w-0 lg:col-span-7">
          <h1
            id="hero-heading"
            className="animate-fade-up text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.035em] [overflow-wrap:break-word] min-[400px]:text-5xl sm:text-6xl lg:text-[4.5rem] lg:leading-[0.98] xl:text-[5rem]"
          >
            A New Perspective{" "}
            <span className="sm:block">
              on <span className="text-primary">Virtual Reality</span>
            </span>
          </h1>

          <p className="mt-6 max-w-[32rem] animate-fade-up text-lg leading-relaxed text-text-secondary [animation-delay:80ms] sm:text-xl sm:leading-relaxed">
            Independent coverage of VR hardware, apps, fitness and
            entertainment.
          </p>

          <div
            id="subscribe"
            className="mt-10 max-w-[32rem] animate-fade-up scroll-mt-32 [animation-delay:160ms]"
          >
            <NewsletterForm />
            <p className="text-sm leading-relaxed text-text-secondary">
              New articles by email once you confirm your address. Unsubscribe
              any time.{" "}
              <Link
                href={siteConfig.privacyHref}
                className="text-text-primary underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
              >
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
