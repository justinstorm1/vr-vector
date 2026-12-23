import type { Metadata } from "next"
import Link from "next/link"

import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Confirm your subscription",
  robots: { index: false, follow: false },
}

const messages = {
  confirmed: {
    title: "You’re subscribed",
    body: `Thanks for confirming. New ${siteConfig.name} articles will arrive in your inbox. You can unsubscribe through the link in any email.`,
  },
  expired: {
    title: "This link has expired",
    body: "Confirmation links last three days. Sign up again and we’ll send you a new one.",
  },
  invalid: {
    title: "This link doesn’t work",
    body: "It may have been copied incompletely. Sign up again and we’ll send you a new one.",
  },
  provider_error: {
    title: "Something went wrong",
    body: "We couldn’t confirm your subscription just now. Open the link from your email again in a moment.",
  },
} as const

const button =
  "inline-flex h-12 items-center rounded-[3px] bg-primary px-6 text-[0.9375rem] font-semibold text-background pressable hover:bg-primary-strong"

export default async function ConfirmPage(
  props: PageProps<"/newsletter/confirm">
) {
  const { token, status } = await props.searchParams
  const message =
    typeof status === "string" && status in messages
      ? messages[status as keyof typeof messages]
      : null
  const pendingToken = !message && typeof token === "string" ? token : null
  const retry = message && status !== "confirmed" && status !== "provider_error"

  return (
    <section className="container-page pt-[calc(var(--header-height)+4rem)] pb-24 sm:pb-32">
      <div className="max-w-xl">
        <h1 className="text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          {pendingToken
            ? "Confirm your subscription"
            : (message ?? messages.invalid).title}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-text-secondary">
          {pendingToken
            ? `Press the button to start receiving new ${siteConfig.name} articles by email. You can unsubscribe at any time.`
            : (message ?? messages.invalid).body}
        </p>
        <div className="mt-8">
          {pendingToken ? (
            <form method="post" action="/api/newsletter/confirm">
              <input type="hidden" name="token" value={pendingToken} />
              <button type="submit" className={button}>
                Confirm subscription
              </button>
            </form>
          ) : (
            <Link
              href={retry || !message ? siteConfig.subscribeHref : "/"}
              className={button}
            >
              {retry || !message
                ? "Sign up again"
                : `Back to ${siteConfig.name}`}
            </Link>
          )}
        </div>
        <p className="mt-8 text-sm leading-relaxed text-text-secondary">
          See our{" "}
          <Link
            href={siteConfig.privacyHref}
            className="text-text-primary underline decoration-border underline-offset-4 hover:decoration-primary"
          >
            Privacy Policy
          </Link>{" "}
          for how we handle your email address.
        </p>
      </div>
    </section>
  )
}
