import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/layout/legal-page"
import { pageMetadata } from "@/lib/metadata"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How VR Vector handles browsing data, newsletter subscriptions and sign-in information, and how to make a privacy request.",
  path: siteConfig.privacyHref,
})

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        {siteConfig.company} operates {siteConfig.name}. You can read our
        articles without creating an account or joining our newsletter. This
        policy explains what happens when you visit, subscribe or sign in.
      </p>
      <section>
        <h2>When you visit</h2>
        <p>
          Our hosting and database providers, Vercel and Convex, process
          requests to load pages, articles and images. These requests may
          include your IP address, browser information, the page requested and
          the time of your visit. We use this information to deliver the site,
          troubleshoot errors and prevent abuse.
        </p>
      </section>
      <section>
        <h2>Newsletter and unsubscribe requests</h2>
        <p>
          When you subscribe, we send your email address to Resend to manage
          your subscription and deliver VR Vector updates. We don’t sell your
          address or share it for advertising. To stop receiving updates, use
          the unsubscribe link in any newsletter. We may keep a record of your
          opt-out so we can honor it.
        </p>
      </section>
      <section>
        <h2>Signup protection</h2>
        <p>
          When you submit the signup form, our server creates a code from your
          IP address using a process called hashing. We send that code to Convex
          to count recent attempts from the same address and limit repeated
          submissions.
        </p>
      </section>
      <section>
        <h2>Cookies, browser storage and admin access</h2>
        <p>
          If you request an admin sign-in link, Convex processes the email
          address you enter. Only approved addresses receive a link through
          Resend. We use cookies and browser storage to verify sign-in links and
          maintain sessions. For editors, the browser also stores article
          previews, and we record administrative activity such as edits and
          publication.
        </p>
      </section>
      <section>
        <h2>Embedded media and other websites</h2>
        <p>
          Some articles load images or videos from other sites, including
          YouTube and Vimeo. When your browser loads that content, the provider
          may receive your IP address and browser details or use cookies. Those
          providers and the websites you visit through our links have their own
          privacy policies.
        </p>
      </section>
      <section>
        <h2>Your choices and privacy requests</h2>
        <p>
          You can clear cookies and site data in your browser, which may sign
          you out. To ask for a copy, correction or deletion of your
          information, contact us below. For newsletter requests, write from the
          address you used to subscribe. We may need to verify your request
          before acting on it. Your rights depend on where you live.
        </p>
      </section>
      <section>
        <h2>Policy updates</h2>
        <p>
          We’ll post changes here and update the date above. Our{" "}
          <Link href={siteConfig.termsHref}>Terms of Use</Link> explain how you
          can use and share our content.
        </p>
      </section>
    </LegalPage>
  )
}
