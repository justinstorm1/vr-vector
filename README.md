# VR Vector

Coming-soon site for [vrvector.com](https://vrvector.com), an independent virtual reality media and lifestyle brand.

Built with Next.js 16 (App Router), TypeScript and Tailwind CSS 4. Runtime dependencies are limited to `next`, `react` and `react-dom`.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm start            # serve the production build
npm run lint
npm run typecheck
npm run format
```

## Project structure

```
app/
  layout.tsx              Root layout: fonts, SEO and social metadata
  (site)/                 Public pages share the header and footer here
    page.tsx              Coming-soon page
    privacy/page.tsx      Privacy page
  api/subscribe/route.ts  Newsletter signup endpoint
  icon.svg, favicon.ico, apple-icon.png   Site icons (from the brand kit)
  opengraph-image.tsx     Social sharing image (generated at build time)
  robots.ts, sitemap.ts
components/
  brand/logo.tsx          Brand kit logos (header, full, symbol, athletics)
  home/                   Hero, hero visual, signup form, "What's Coming"
  layout/                 Header, footer
lib/
  site-config.ts          Central brand configuration (links, socials, author)
  coverage.ts             Coverage areas shown under "What's Coming"
  newsletter/providers.ts Newsletter provider adapters
  visual/surface.ts       Math for the hero visualization
public/brand/             Brand kit SVGs and PNG icons
assets/fonts/             Space Grotesk files used only by the OG image
```

When the full site launches, add new routes (for example `app/(site)/coverage/[slug]`, `app/(site)/reviews`, `app/(site)/shop`) inside `app/(site)/` so they inherit the header and footer. The coverage slugs in `lib/coverage.ts` are reserved for those category pages.

## Customize content

Most changes happen in **`lib/site-config.ts`**:

| Setting | Purpose |
| --- | --- |
| `url` | Canonical site URL used in metadata, sitemap and OG tags |
| `description`, `tagline` | Hero copy and SEO description |
| `contactEmail` | Adds a footer **Contact** link. Hidden when empty |
| `social.x / youtube / linkedin` | Footer social links. **Each link is hidden until a URL is set.** `social.x.handle` (for example `@vrvector`) is also used for X card metadata |
| `company` | Footer line "A StormXR LLC brand." |

The copyright year updates automatically, even if the site isn't rebuilt.

### Brand assets

The logos in `public/brand/` come straight from the VR Vector brand kit. All lettering is outlined, so use the SVGs as supplied. Don't recreate the wordmark in a font or place another icon next to it.

- `header.svg`: compact lockup in the site header (158px wide on phones, 210px on desktop)
- `vr-vector.svg`: lockup at the original proportions (used in the OG image)
- `symbol.svg` / `symbol-white.svg`: standalone mark in color or monochrome
- `athletics.svg`: VR Vector Athletics, used only in the apparel teaser
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`: copied to `app/` as `icon.svg`, `favicon.ico` and `apple-icon.png`, so Next.js generates the icon tags

To update a logo, replace the file in `public/brand/` (and the matching icon file in `app/`) with the new brand kit version.

### Colors and type

The design tokens are CSS variables at the top of `app/globals.css` (`--background`, `--surface`, `--primary`, and so on). Tailwind exposes them as utilities such as `bg-surface`, `text-primary` and `border-border`. Headlines use Space Grotesk and body text uses Inter, both self-hosted through `next/font`.

## Newsletter

The signup form posts to `/api/subscribe`, which forwards the address to one provider. **Nothing is simulated.** Until a provider is configured, the endpoint returns `503 not_configured` and the form tells visitors that signups aren't open yet and their address wasn't saved.

1. Pick a provider and set `NEWSLETTER_PROVIDER` plus that provider's variables:

   | `NEWSLETTER_PROVIDER` | Required variables | Notes |
   | --- | --- | --- |
   | `resend` (default when `RESEND_API_KEY` is set) | `RESEND_API_KEY`, `RESEND_SEGMENT_ID` | Saves each signup as a Resend contact (email only) in the segment given by `RESEND_SEGMENT_ID` (the "VR Vector Newsletter" segment) using the official `resend` SDK. Email everyone with a Broadcast (see below) |
   | `buttondown` | `BUTTONDOWN_API_KEY` | |
   | `kit` | `KIT_API_KEY`, `KIT_FORM_ID` | Kit (ConvertKit) v4 API. Creates the subscriber, then adds them to the form |
   | `mailchimp` | `MAILCHIMP_API_KEY`, `MAILCHIMP_AUDIENCE_ID` | The data center is read from the key suffix (for example `-us21`). Uses double opt-in (`pending`) |
   | `beehiiv` | `BEEHIIV_API_KEY`, `BEEHIIV_PUBLICATION_ID` | Sends the welcome email |
   | `webhook` | `NEWSLETTER_WEBHOOK_URL`, optional `NEWSLETTER_WEBHOOK_SECRET` | POSTs `{ "email", "source" }` as JSON, with the secret as a Bearer token. Works with Zapier, Make, n8n or your own API |

2. For local testing, put the variables in `.env.local` (git-ignored):

   ```bash
   NEWSLETTER_PROVIDER=buttondown
   BUTTONDOWN_API_KEY=your-key
   ```

3. On Vercel, add the same variables under **Project → Settings → Environment Variables**, then redeploy.

4. Submit a real address and confirm it appears in the provider dashboard. Provider APIs change, so check the request in `lib/newsletter/providers.ts` against the provider's current docs (each adapter links to them).

Keys are only read on the server and never reach the browser. The form validates on both client and server and includes a hidden honeypot field to filter basic bots. If a provider says an address is already subscribed, the visitor sees the success message.

### Emailing everyone with Resend

1. Put your key and segment ID in `.env.local` as `RESEND_API_KEY=re_...` and `RESEND_SEGMENT_ID=...` (no `NEXT_PUBLIC_` prefix, which would expose them to browsers). Add the same variables in Vercel and redeploy.
2. Every address entered in the form appears under **Contacts** in Resend, in the "VR Vector Newsletter" segment.
3. To send an update to all of them, verify your sending domain under **Domains**, then open **Broadcasts**, create a broadcast, choose the "VR Vector Newsletter" segment, write the email and send or schedule it. Resend adds an unsubscribe link and skips anyone who has unsubscribed.

To add another provider, add an entry to the `providers` map in `lib/newsletter/providers.ts`.

## Deploy to Vercel

1. Push the repository to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository. The framework preset (Next.js) and build settings are detected automatically.
3. Add any newsletter environment variables.
4. Deploy, then add `vrvector.com` under **Project → Settings → Domains** and follow the DNS instructions.

If the production domain changes, update `url` in `lib/site-config.ts` so canonical URLs, the sitemap and social images point to the right place.

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus styles and keyboard-reachable controls
- Text colors meet WCAG AA against the navy background
- The hero visualization is a decorative Canvas 2D drawing (hidden from assistive tech). It pauses when offscreen or the tab is hidden, caps its frame rate on touch devices, limits pixel density on large displays, and shows a single still frame when `prefers-reduced-motion` is set
- All pages are statically prerendered except the subscribe endpoint

## Privacy page

`app/(site)/privacy/page.tsx` is a plain-language starting point that matches how the site works today (newsletter only, no analytics). Review it before launch, and again whenever you add analytics, advertising or a store.
