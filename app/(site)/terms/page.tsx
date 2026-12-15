import type { Metadata } from "next"
import Link from "next/link"

import { LegalPage } from "@/components/layout/legal-page"
import { pageMetadata } from "@/lib/metadata"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Rules for using VR Vector, sharing articles, subscribing to the newsletter and requesting permission to reuse content.",
  path: siteConfig.termsHref,
})

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <p>
        {siteConfig.company} publishes {siteConfig.name}, an independent
        publication covering virtual reality. These terms apply to our website
        and newsletter. By using either, you agree to these terms.
      </p>
      <section>
        <h2>Sharing and reusing articles</h2>
        <p>
          You’re welcome to share links to our articles and quote brief excerpts
          of our original writing with credit to the author and a link to the
          article. For permission to republish a full article, translate it or
          reuse our artwork, contact us below. These terms don’t limit fair use
          or other rights you have under applicable law.
        </p>
      </section>
      <section>
        <h2>Ownership and third-party material</h2>
        <p>
          Our articles, branding and original graphics belong to us or our
          contributors. Other publishers’ articles, product names, logos, images
          and videos belong to their respective owners. We can’t grant
          permission to reuse someone else’s work.
        </p>
      </section>
      <section>
        <h2>Using the site responsibly</h2>
        <p>
          Don’t disrupt the site, bypass submission limits, attempt to access
          another person’s account or use our forms to send unwanted email.
          Admin access is restricted to authorized editors. Keep sign-in links
          private.
        </p>
      </section>
      <section>
        <h2>Newsletter</h2>
        <p>
          Subscribe only with an email address you’re authorized to use. Signing
          up means you agree to receive VR Vector updates. You can unsubscribe
          through the link in any newsletter. See our{" "}
          <Link href={siteConfig.privacyHref}>Privacy Policy</Link> for details
          about how we use your information.
        </p>
      </section>
      <section>
        <h2>Reviews, product information and external links</h2>
        <p>
          Reviews reflect the author’s experience at the time of publication.
          Prices, availability and headset compatibility can change. Check
          current specifications and safety instructions with the manufacturer
          before purchasing or using equipment. Links to stores, videos and
          other publications don’t imply endorsement. Those sites set their own
          terms.
        </p>
      </section>
      <section>
        <h2>Availability and changes</h2>
        <p>
          We may correct articles, remove content or interrupt access for
          maintenance. We can’t guarantee uninterrupted access or error-free
          reporting. If we change these terms, we’ll post the updated version
          here with a revised date. Nothing here limits rights that applicable
          law protects.
        </p>
      </section>
    </LegalPage>
  )
}
