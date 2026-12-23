import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { CurrentYear } from "@/components/layout/current-year"
import { configuredSocialLinks, siteConfig } from "@/lib/site-config"

const BUILD_YEAR = new Date().getFullYear()

export function SiteFooter() {
  const links = [
    siteConfig.contactEmail
      ? {
          label: "Contact",
          href: `mailto:${siteConfig.contactEmail}`,
          external: false,
        }
      : null,
    { label: "Privacy Policy", href: siteConfig.privacyHref, external: false },
    { label: "Terms of Use", href: siteConfig.termsHref, external: false },
    { label: "DMCA", href: siteConfig.dmcaHref, external: false },
    ...configuredSocialLinks().map((s) => ({
      label: s.label,
      href: s.url,
      external: true,
    })),
  ].filter((l) => l !== null)

  return (
    <footer className="border-t border-border">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="shrink-0">
            <Logo variant="symbol" className="w-8" />
          </Link>
          <p className="text-sm leading-relaxed text-text-secondary">
            &copy; <CurrentYear buildYear={BUILD_YEAR} /> {siteConfig.name}.
            <br className="sm:hidden" /> A {siteConfig.company} brand.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
            {links.map((link) => (
              <li key={link.label}>
                {link.external ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-text-secondary transition-colors hover:text-text-primary"
                  >
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    className="link-underline text-text-secondary transition-colors hover:text-text-primary"
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-page pb-10 text-[0.8125rem] leading-relaxed text-text-secondary">
        An independent publication. Not affiliated with or endorsed by any
        hardware manufacturer, platform, or media outlet.
      </div>
    </footer>
  )
}
