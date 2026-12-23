import type { Metadata } from "next"
import Link from "next/link"
import { Fragment } from "react"

import { LegalPage } from "@/components/layout/legal-page"
import { pageMetadata } from "@/lib/metadata"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How VR Vector handles browsing data, newsletter subscriptions, sign-in information and copyright notices, the legal bases we rely on, and your rights, including under the GDPR.",
  path: siteConfig.privacyHref,
})

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        {siteConfig.company} operates {siteConfig.name}. You can read our
        articles without creating an account or joining our newsletter. This
        policy explains what personal data we handle when you visit, subscribe,
        sign in or contact us, why we handle it, how long we keep it and the
        rights you have, including under the EU and UK General Data Protection
        Regulation (GDPR).
      </p>

      <section>
        <h2>Who is responsible for your data</h2>
        <p>
          {siteConfig.company} is the controller of the personal data described
          here. You can reach us at:
        </p>
        <address>
          {siteConfig.company}
          {siteConfig.mailingAddress.map((line) => (
            <Fragment key={line}>
              <br />
              {line}
            </Fragment>
          ))}
          <br />
          United States
          <br />
          Email:{" "}
          <a href={`mailto:${siteConfig.legalEmail}`}>
            {siteConfig.legalEmail}
          </a>
        </address>
      </section>

      <section>
        <h2>When you visit</h2>
        <p>
          Our hosting and database providers, Vercel and Convex, process
          requests to load pages, articles and images. These requests may
          include your IP address, browser information, the page requested and
          the time of your visit. We use this information to deliver the site,
          keep it secure, troubleshoot errors and prevent abuse. Our legal basis
          is our legitimate interest in running a secure, working website (GDPR
          Article 6(1)(f)). These logs are kept by our providers for a limited
          period and then deleted.
        </p>
        <p>
          We don’t use analytics, advertising or tracking tools, and we don’t
          build profiles of visitors.
        </p>
      </section>

      <section>
        <h2>Newsletter</h2>
        <p>
          When you sign up, we send your email address to Resend, which emails
          you a link to confirm your subscription. Your address is added to our
          list only after you confirm it. If you don’t confirm within three
          days, the link expires and we don’t add you. Once you confirm, Resend
          stores your address and the date you subscribed so we can send you new{" "}
          {siteConfig.name} articles and show that you agreed to receive them.
        </p>
        <p>
          Our legal basis is your consent (GDPR Article 6(1)(a)). You can
          withdraw it at any time with the unsubscribe link in any newsletter or
          by emailing us. We keep your address until you unsubscribe. After
          that, we keep a record of your opt-out so we don’t email you again. We
          don’t sell your address or share it for advertising.
        </p>
      </section>

      <section>
        <h2>Signup protection</h2>
        <p>
          When you submit the signup form, our server creates a code from your
          IP address using a process called hashing. We send that code to Convex
          to count recent attempts from the same address and limit repeated
          submissions. The code isn’t linked to your email address and is used
          only for this purpose. Our legal basis is our legitimate interest in
          preventing abuse of the signup form (GDPR Article 6(1)(f)).
        </p>
      </section>

      <section>
        <h2>Cookies and browser storage</h2>
        <p>
          The public site doesn’t set cookies or use browser storage, so we
          don’t show a cookie banner. Cookies are used only when an editor signs
          in. If you request an admin sign-in link, Convex processes the email
          address you enter, and only approved addresses receive a link through
          Resend. We then use cookies and browser storage to verify the link,
          keep you signed in and store article previews. These are strictly
          necessary for the sign-in you asked for. We also record administrative
          activity such as edits and publication, and keep it while it’s needed
          to run the site.
        </p>
      </section>

      <section>
        <h2>Embedded videos and other websites</h2>
        <p>
          Some articles include YouTube or Vimeo videos. A video loads only when
          you press play. Until then, your browser doesn’t contact the video
          provider. When you press play, the provider receives your IP address
          and browser details and may set cookies. We use YouTube’s
          privacy-enhanced mode and Vimeo’s “do not track” setting. Some
          articles also show images hosted on other sites, which receive your IP
          address when the image loads.
        </p>
        <p>
          The VR Vector Athletics store is run by Fourthwall, under its own
          privacy policy and cookie settings. The providers above, and other
          websites you visit through our links, have their own privacy policies.
        </p>
      </section>

      <section>
        <h2>Copyright notices</h2>
        <p>
          If you send us a DMCA notice or counter-notice, we use the information
          in it to process your request and keep a record of it for as long as
          we need to handle the claim, and for up to three years afterwards. As
          the law requires, we forward counter-notices, including the sender’s
          name and contact details, to the person who sent the original notice.
          We may also share a notice with the person whose material it concerns.
          Our legal basis is our legitimate interest in responding to copyright
          claims and meeting our legal obligations (GDPR Article 6(1)(f)). See{" "}
          <Link href={siteConfig.dmcaHref}>Copyright and DMCA notices</Link> in
          our Terms of Use.
        </p>
      </section>

      <section>
        <h2>Who receives your data</h2>
        <p>
          We share personal data only with the service providers that run the
          site for us:
        </p>
        <ul>
          <li>Vercel, which hosts the website.</li>
          <li>
            Convex, which runs our database, sign-in and signup protection.
          </li>
          <li>
            Resend, which sends our emails and stores our subscriber list.
          </li>
        </ul>
        <p>
          They process data on our behalf under data processing terms. We may
          also disclose data if the law requires it, or to protect our rights or
          the safety of others.
        </p>
      </section>

      <section>
        <h2>International transfers</h2>
        <p>
          We and our providers are based in the United States, so if you’re in
          the European Economic Area, the United Kingdom or Switzerland, your
          data is transferred to the US. Where a provider is certified under the
          EU–US Data Privacy Framework (and its UK and Swiss extensions), we
          rely on that certification. Otherwise, we rely on the European
          Commission’s Standard Contractual Clauses in the provider’s data
          processing terms.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>
          Depending on where you live, and in all cases if you’re in the EEA or
          the UK, you have the right to:
        </p>
        <ul>
          <li>Access the personal data we hold about you and get a copy.</li>
          <li>Correct data that’s inaccurate or incomplete.</li>
          <li>Ask us to delete your data.</li>
          <li>Ask us to restrict how we use your data.</li>
          <li>
            Receive data you gave us in a portable format and have it sent to
            another organization.
          </li>
          <li>Object to our use of your data based on legitimate interests.</li>
          <li>
            Withdraw your consent at any time, without affecting what we did
            before you withdrew it.
          </li>
        </ul>
        <p>
          To use these rights, email us at the address above. For newsletter
          requests, write from the address you subscribed with. We may need to
          verify your identity before acting, and we’ll respond within one
          month. You can also clear cookies and site data in your browser at any
          time, which may sign you out.
        </p>
        <p>
          If you think we’ve mishandled your data, please contact us first. You
          also have the right to complain to the data protection authority in
          the EU or EEA country where you live or work, or, in the UK, to the
          Information Commissioner’s Office.
        </p>
      </section>

      <section>
        <h2>Other information</h2>
        <p>
          We don’t make decisions about you based solely on automated
          processing. You don’t have to give us any personal data to read{" "}
          {siteConfig.name}. Your email address is needed only if you want the
          newsletter. {siteConfig.name} isn’t directed at children under 16, and
          we don’t knowingly collect their personal data.
        </p>
      </section>

      <section>
        <h2>Policy updates</h2>
        <p>
          We’ll post changes here and update the date above. If a change affects
          how we use the data of newsletter subscribers in a significant way,
          we’ll tell them by email. Our{" "}
          <Link href={siteConfig.termsHref}>Terms of Use</Link> explain how you
          can use and share our content.
        </p>
      </section>
    </LegalPage>
  )
}
