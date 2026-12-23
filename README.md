# VR Vector

Coming-soon site for [www.vrvector.com](https://www.vrvector.com), an independent virtual reality media and lifestyle brand.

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

| Setting                         | Purpose                                                                                                                                       |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `url`                           | Canonical site URL used in metadata, sitemap and OG tags                                                                                      |
| `description`, `tagline`        | Hero copy and SEO description                                                                                                                 |
| `contactEmail`                  | Adds a footer **Contact** link. Hidden when empty                                                                                             |
| `social.x / youtube / linkedin` | Footer social links. **Each link is hidden until a URL is set.** `social.x.handle` (for example `@vrvector`) is also used for X card metadata |
| `company`                       | Footer line "A StormXR LLC brand."                                                                                                            |

The copyright year updates automatically, even if the site isn't rebuilt.

### Brand assets

The logos in `public/brand/` come straight from the VR Vector brand kit. All lettering is outlined, so use the SVGs as supplied. Don't recreate the wordmark in a font or place another icon next to it.

- `header.svg`: compact lockup in the site header (158px wide on phones, 210px on desktop)
- `vr-vector.svg`: lockup at the original proportions (used in the OG image)
- `symbol.svg` / `symbol-white.svg`: standalone mark in color or monochrome
- `athletics.svg`: VR Vector Athletics, used on the home teaser and the `/athletics` page
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`: copied to `app/` as `icon.svg`, `favicon.ico` and `apple-icon.png`, so Next.js generates the icon tags

To update a logo, replace the file in `public/brand/` (and the matching icon file in `app/`) with the new brand kit version.

### Colors and type

The design tokens are CSS variables at the top of `app/globals.css` (`--background`, `--surface`, `--primary`, and so on). Tailwind exposes them as utilities such as `bg-surface`, `text-primary` and `border-border`. Headlines use Space Grotesk and body text uses Inter, both self-hosted through `next/font`.

## Newsletter

Convex limits signup requests to five per IP per one-minute window across server instances. The route hashes the address before sending it to Convex. Outside Vercel, configure the reverse proxy to overwrite `X-Forwarded-For`. Requests without a client address share a limit.

The signup form posts to `/api/subscribe`, which forwards the address to one provider. **Nothing is simulated.** Until a provider is configured, the endpoint returns `503 not_configured` and the form tells visitors that signups aren't open yet and their address wasn't saved.

1. Pick a provider and set `NEWSLETTER_PROVIDER` plus that provider's variables:

   | `NEWSLETTER_PROVIDER`                           | Required variables                                             | Notes                                                                                                                                                                                                            |
   | ----------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `resend` (default when `RESEND_API_KEY` is set) | `RESEND_API_KEY`, `RESEND_SEGMENT_ID`                          | Saves each signup as a Resend contact (email only) in the segment given by `RESEND_SEGMENT_ID` (the "VR Vector Newsletter" segment) using the official `resend` SDK. Email everyone with a Broadcast (see below) |
   | `buttondown`                                    | `BUTTONDOWN_API_KEY`                                           |                                                                                                                                                                                                                  |
   | `kit`                                           | `KIT_API_KEY`, `KIT_FORM_ID`                                   | Kit (ConvertKit) v4 API. Creates the subscriber, then adds them to the form                                                                                                                                      |
   | `mailchimp`                                     | `MAILCHIMP_API_KEY`, `MAILCHIMP_AUDIENCE_ID`                   | The data center is read from the key suffix (for example `-us21`). Uses double opt-in (`pending`)                                                                                                                |
   | `beehiiv`                                       | `BEEHIIV_API_KEY`, `BEEHIIV_PUBLICATION_ID`                    | Sends the welcome email                                                                                                                                                                                          |
   | `webhook`                                       | `NEWSLETTER_WEBHOOK_URL`, optional `NEWSLETTER_WEBHOOK_SECRET` | POSTs `{ "email", "source" }` as JSON, with the secret as a Bearer token. Works with Zapier, Make, n8n or your own API                                                                                           |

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
2. Signups use double opt-in (`lib/newsletter/confirm.ts`). The form only emails a confirmation link, sent from `EMAIL_FROM` (default `VR Vector <hello@vrvector.com>`). The address appears under **Contacts** in Resend, in the "VR Vector Newsletter" segment, once its owner opens the link and presses **Confirm subscription** at `/newsletter/confirm`. Links are signed and last three days; nothing is stored for addresses that never confirm. Optionally set `NEWSLETTER_CONFIRM_SECRET` to sign links with a key other than one derived from `RESEND_API_KEY` (changing either invalidates links not yet confirmed).
3. To send an update to all of them, verify your sending domain under **Domains**, then open **Broadcasts**, create a broadcast, choose the "VR Vector Newsletter" segment, write the email and send or schedule it. Resend adds an unsubscribe link and skips anyone who has unsubscribed.

Other providers add addresses directly, so turn on double opt-in in their dashboards (the Mailchimp adapter already requests it).

To add another provider, add an entry to the `providers` map in `lib/newsletter/providers.ts`.

## Fourthwall store section

`fourthwall/store.html` is pasted into a Fourthwall Custom Code section. It loads its fonts from `public/fonts` on www.vrvector.com rather than from Google Fonts, so the site must be deployed before the store section can use them. After changing the file, paste it into Fourthwall again.

## Admin and articles (Convex)

Articles live in [Convex](https://convex.dev). Admins manage them at `/admin`: write an article in the rich-text editor, or import a link to an article published elsewhere. Written articles go live at `/articles/<slug>`; imported links appear on the articles page and open the original site.

Each article has an **Email subscribers when published** checkbox (on by default for written articles, off for imported links). When it is on, Resend sends the newsletter immediately when the article goes live. It never sends twice for the same article.

### First-time setup

1. Run `npx convex dev`. It asks you to log in and create a project (call it `vr-vector`; don't reuse another site's project, because deploying replaces that project's functions). Leave it running while you work: it pushes `convex/` on every save.
2. Set the Convex environment variables. These live on Convex, not in `.env.local` or Vercel:

   ```bash
   npx convex env set ADMIN_EMAILS "you@example.com,other@example.com"
   npx convex env set SITE_URL http://localhost:3000
   npx convex env set RESEND_API_KEY        # paste the key when asked
   npx convex env set RESEND_SEGMENT_ID 741aba4b-7cbf-4ed9-afc3-ca20c9099e66
   npx convex env set EMAIL_FROM "VR Vector <hello@vrvector.com>"
   npx convex env set MAILING_ADDRESS "StormXR LLC, street, city, state ZIP"
   ```

   | Variable               | Purpose                                                                                                                                 |
   | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
   | `ADMIN_EMAILS`         | Only listed addresses receive sign-in links. Sign-in and every admin function check this list again.                        |
   | `SITE_URL`             | Origin used in sign-in links and newsletter links. `http://localhost:3000` on the dev deployment, `https://www.vrvector.com` on production. |
   | `RESEND_API_KEY`       | Sends the sign-in emails and creates the newsletter broadcasts.                                                                         |
   | `RESEND_SEGMENT_ID`    | The "VR Vector Newsletter" segment.                                                                                                     |
   | `EMAIL_FROM`           | Sender. Must be on a domain verified in Resend.                                                                                         |
   | `MAILING_ADDRESS`      | Postal address in the newsletter footer, required by anti-spam law.                                                                     |

3. Run `npm run dev`, open `/sign-in`, enter an address from `ADMIN_EMAILS` and open the emailed link in the same browser.

### Admin

- **Dashboard** (`/admin`): every article with search, filters and quick publish, unpublish, edit and delete.
- **New article** (`/admin/articles/new`): write one, or paste a link and the title, summary, image, author and date fill in.
- **Statuses**: draft, published, or scheduled for a date and time (published automatically, to the minute).
- **Preview**: opens the article as readers will see it in another tab and updates as you type.
- **Categories** (`/admin/categories`): add, rename (moves every article) and delete.
- **Activity** (`/admin/activity`): who changed what.

### Public pages

- `/articles`: all articles, with search and category filters.
- `/articles/<slug>`: one article, with its share image.
- `/articles/category/<slug>` and `/articles/tag/<slug>`.
- `/articles/feed.xml`: the RSS feed.

Pages are cached for up to a minute, so a newly published article can take about a minute to appear.

### How it fits together

- `convex/schema.ts`: the `articles`, `categories`, `media`, `activity` and `users` tables.
- `convex/articles.ts`: public queries for the site and admin functions (each starts with `requireAdmin`). Publishing, including scheduled publishing, queues the email once per article.
- `convex/categories.ts`, `convex/media.ts`, `convex/activity.ts`: categories, uploads and the activity log.
- `convex/newsletter.ts`: creates the Resend broadcast. The email markup is in `convex/lib/articleEmail.ts`, which mirrors `emails/new-article.html`.
- `convex/auth.ts`, `convex/users.ts`, `convex/lib/admin.ts`: sign-in with an emailed link (Convex Auth) and the admin check.
- `proxy.ts`: sends signed-out visitors from `/admin` to `/sign-in`. The admin layout and the Convex functions do the real checks.
- `app/api/article-meta`: reads a link's details for the importer. Admins only; it refuses non-https links and private network addresses.
- `app/(admin)`: the sign-in and admin pages. `components/admin`: the editor and forms.
- `app/(site)/articles`, `components/articles`, `lib/articles.ts`: the public pages.

Uploads are stored in Convex file storage, and deleting an article deletes its uploads. Don't delete an article after its email has gone out, or the images in that email stop loading.

## Deploy to Vercel

1. Push the repository to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository. The framework preset (Next.js) and build settings are detected automatically.
3. Add any newsletter environment variables.
4. For Convex: in the Convex dashboard, open the production deployment, set the same Convex variables as above (with `SITE_URL=https://www.vrvector.com`), and generate a deploy key. In Vercel, add it as `CONVEX_DEPLOY_KEY` and change the build command to `npx convex deploy --cmd 'npm run build'`. Each deploy then pushes `convex/` and builds the site against the production deployment.
5. Deploy, then add `vrvector.com` under **Project → Settings → Domains** and follow the DNS instructions.

If the production domain changes, update `url` in `lib/site-config.ts` so canonical URLs, the sitemap and social images point to the right place.

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus styles and keyboard-reachable controls
- Text colors meet WCAG AA against the navy background
- The hero backdrop is a decorative SVG (hidden from assistive tech) whose slow zoom stops when `prefers-reduced-motion` is set
- The home and privacy pages are statically prerendered. Articles are read from Convex on each request, so a published article appears immediately

## Privacy page

`app/(site)/privacy/page.tsx` is a plain-language starting point that matches how the site works today (newsletter only, no analytics). Review it before launch, and again whenever you add analytics, advertising or a store.
