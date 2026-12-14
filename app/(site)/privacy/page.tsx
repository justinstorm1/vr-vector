import type { Metadata } from "next"
import Link from "next/link"

import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${siteConfig.name} handles the information you share with it.`,
  alternates: { canonical: "/privacy" },
}

/*
 * Plain-language starting point that reflects how this site works today.
 * Review it (ideally with legal counsel) whenever you add analytics,
 * advertising, a store, or a new newsletter provider.
 */
export default function PrivacyPage() {
  return (
    <article className="container-page pt-[calc(var(--header-height)+4rem)] pb-24 sm:pb-32">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 eyebrow">
          <span aria-hidden="true" className="h-px w-8 bg-primary" />
          Legal
        </p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
          Privacy
        </h1>

        <div className="mt-10 space-y-8 text-lg leading-[1.75] text-text-secondary [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:tracking-[-0.01em] [&_h2]:text-text-primary">
          <section>
            <h2>The short version</h2>
            <p>
              {siteConfig.name} collects as little as possible. If you subscribe
              to the newsletter, your email address is used only to send you{" "}
              {siteConfig.name} updates, and you can unsubscribe at any time
              using the link in every email.
            </p>
          </section>
          <section>
            <h2>Newsletter</h2>
            <p>
              When you subscribe, your email address is sent to the email
              service that delivers the newsletter. It is not sold or shared for
              advertising.
            </p>
          </section>
          <section>
            <h2>Who runs this site</h2>
            <p>
              {siteConfig.name} is operated by {siteConfig.company}.
              {siteConfig.contactEmail ? (
                <>
                  {" "}
                  Questions about your data can be sent to{" "}
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="text-text-primary underline decoration-border underline-offset-4 hover:decoration-primary"
                  >
                    {siteConfig.contactEmail}
                  </a>
                  .
                </>
              ) : null}
            </p>
          </section>
        </div>

        <Link
          href="/"
          className="group mt-14 inline-flex items-center gap-2 text-[0.9375rem] font-medium text-primary"
        >
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-x-0.5"
          >
            &larr;
          </span>
          <span className="link-underline">Back to {siteConfig.name}</span>
        </Link>
      </div>
    </article>
  )
}
