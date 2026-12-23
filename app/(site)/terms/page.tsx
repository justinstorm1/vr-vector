import type { Metadata } from "next"
import Link from "next/link"
import { Fragment } from "react"

import { LegalPage } from "@/components/layout/legal-page"
import { pageMetadata } from "@/lib/metadata"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Rules for using VR Vector, sharing articles, subscribing to the newsletter, requesting permission to reuse content and sending DMCA copyright notices.",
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
          permission to reuse someone else’s work. If you believe something on{" "}
          {siteConfig.name} infringes your copyright, see{" "}
          <a href="#dmca">Copyright and DMCA notices</a> below.
        </p>
      </section>
      <CopyrightSection />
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
          Subscribe only with an email address you’re authorized to use. After
          you sign up, we email you a link to confirm your address. Confirming
          means you agree to receive VR Vector updates. You can unsubscribe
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

/** DMCA notice and counter-notice procedure, 17 U.S.C. § 512. */
function CopyrightSection() {
  const agent = siteConfig.dmcaAgent
  return (
    <section id="dmca" className="scroll-mt-[calc(var(--header-height)+2rem)]">
      <h2>Copyright and DMCA notices</h2>
      <p>
        We respect the intellectual property rights of others and respond to
        notices of claimed copyright infringement that comply with the Digital
        Millennium Copyright Act (DMCA), 17 U.S.C. § 512. This applies to
        material on {siteConfig.domain}, including articles, guest articles,
        images, embedded media and the links we publish.
      </p>

      <h3>Designated copyright agent</h3>
      <p>Send copyright notices and counter-notices to:</p>
      <address>
        {agent.name}
        {agent.address.map((line) => (
          <Fragment key={line}>
            <br />
            {line}
          </Fragment>
        ))}
        {agent.phone && (
          <>
            <br />
            Phone: <a href={`tel:${agent.phone}`}>{agent.phone}</a>
          </>
        )}
        <br />
        Email: <a href={`mailto:${agent.email}`}>{agent.email}</a>
      </address>
      <p>
        Please put “DMCA notice” or “DMCA counter-notice” in the subject line.
      </p>

      <h3>Sending a takedown notice</h3>
      <p>
        If you believe material on {siteConfig.name} infringes your copyright,
        send our agent a written notice that includes:
      </p>
      <ol>
        <li>
          Your physical or electronic signature, as the copyright owner or a
          person authorized to act on the owner’s behalf.
        </li>
        <li>
          Identification of the copyrighted work you claim has been infringed,
          or a representative list if a single notice covers multiple works.
        </li>
        <li>
          Identification of the material you claim is infringing, with enough
          information for us to locate it, such as the URL of each page.
        </li>
        <li>Your name, mailing address, telephone number and email address.</li>
        <li>
          A statement that you have a good-faith belief that the use of the
          material in the manner complained of is not authorized by the
          copyright owner, its agent or the law.
        </li>
        <li>
          A statement that the information in your notice is accurate and, under
          penalty of perjury, that you are the copyright owner or are authorized
          to act on the owner’s behalf.
        </li>
      </ol>
      <p>
        We may not act on a notice that doesn’t substantially meet these
        requirements. When we receive a valid notice, we promptly remove or
        disable access to the material and make a reasonable effort to let the
        person who provided it know.
      </p>

      <h3>Sending a counter-notice</h3>
      <p>
        If material you provided was removed or disabled and you believe this
        happened because of a mistake or misidentification, send our agent a
        written counter-notice that includes:
      </p>
      <ol>
        <li>Your physical or electronic signature.</li>
        <li>
          Identification of the material that was removed or disabled and the
          location where it appeared before removal.
        </li>
        <li>
          A statement, under penalty of perjury, that you have a good-faith
          belief the material was removed or disabled as a result of a mistake
          or misidentification of the material.
        </li>
        <li>Your name, address and telephone number.</li>
        <li>
          A statement that you consent to the jurisdiction of the federal
          district court for the judicial district where your address is located
          or, if your address is outside the United States, any judicial
          district in which {siteConfig.company} may be found, and that you will
          accept service of process from the person who sent the original notice
          or that person’s agent.
        </li>
      </ol>
      <p>
        We forward valid counter-notices to the person who sent the original
        notice. Unless that person tells us they have filed a court action
        seeking to restrain the activity, we restore the material, or stop
        disabling access to it, no sooner than 10 and no later than 14 business
        days after we receive the counter-notice.
      </p>

      <h3>Misrepresentation</h3>
      <p>
        Under 17 U.S.C. § 512(f), anyone who knowingly and materially
        misrepresents that material is infringing, or that it was removed by
        mistake, may be liable for damages, including costs and attorneys’ fees.
        Please consider whether fair use or another exception applies before
        sending a notice. If you’re unsure, consult a lawyer.
      </p>

      <h3>Repeat infringers</h3>
      <p>
        In appropriate circumstances, we remove the editor or contributor access
        of anyone found to be a repeat infringer, and we may stop publishing
        their work.
      </p>

      <h3>Material hosted elsewhere</h3>
      <p>
        Linked articles from other publishers, embedded videos and the VR Vector
        Athletics store, which runs on Fourthwall, are hosted by those services.
        Send notices about material stored there to the service that hosts it.
        We’ll also remove our link or embed when we receive a valid notice about
        it.
      </p>
    </section>
  )
}
