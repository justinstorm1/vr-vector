/**
 * The "new article" newsletter email, filled in for one article.
 *
 * The markup mirrors emails/new-article.html (the copy you preview and can
 * paste into Resend). Change both together. Styles are emails/global.css.
 */

export interface ArticleEmailInput {
  title: string
  author: string
  summary: string
  category: string
  url: string
  publishedAt: number
  /** Omitted for articles hosted on another site. */
  readMinutes?: number
  imageUrl: string | null
  imageAlt: string
  excerpt: string
  keyPoints: string[]
  siteUrl: string
  mailingAddress: string
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function formatPublishDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

const STYLES = `
:root { color-scheme: dark; supported-color-schemes: dark; }

body, table, td, p, a, li, blockquote {
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
}

body {
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
  background-color: #080D16;
  color: #F4F7FB;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.6;
}

table { border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
img { border: 0; outline: none; text-decoration: none; display: block; max-width: 100%; height: auto; -ms-interpolation-mode: bicubic; }

/* Layout */
.wrapper { width: 100%; background-color: #080D16; padding: 32px 0; }
.container { width: 100%; max-width: 600px; margin: 0 auto; background-color: #080D16; }
.section { padding: 32px 40px; }
.card { background-color: #111B2B; border: 1px solid #223047; border-radius: 4px; padding: 28px; }

/* Header */
.header { padding: 32px 40px 24px; border-bottom: 1px solid #223047; }
.logo { width: 180px; height: auto; }

/* Type */
h1, h2, h3 {
  margin: 0 0 16px;
  color: #F4F7FB;
  font-family: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.15;
}
h1 { font-size: 34px; }
h2 { font-size: 26px; }
h3 { font-size: 20px; }
p { margin: 0 0 16px; color: #98A6BA; font-size: 16px; line-height: 1.65; }
.lead { color: #F4F7FB; font-size: 19px; line-height: 1.55; }
.eyebrow {
  margin: 0 0 12px;
  color: #98A6BA;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.accent { color: #00D4F0; }
.muted { color: #98A6BA; }
.small { font-size: 13px; line-height: 1.6; }

a { color: #00D4F0; text-decoration: underline; }
a:hover { color: #5BE5F7; }

ul, ol { margin: 0 0 16px; padding-left: 22px; color: #98A6BA; }
li { margin: 0 0 8px; }

blockquote {
  margin: 0 0 16px;
  padding: 4px 0 4px 18px;
  border-left: 2px solid #00D4F0;
  color: #F4F7FB;
  font-style: italic;
}

code {
  font-family: SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 14px;
  background-color: #182438;
  color: #F4F7FB;
  padding: 2px 6px;
  border-radius: 3px;
}

/* Buttons: use on an <a> tag */
.button {
  display: inline-block;
  background-color: #00D4F0;
  color: #080D16 !important;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none !important;
  padding: 15px 26px;
  border-radius: 3px;
}
.button-outline {
  display: inline-block;
  background-color: transparent;
  color: #00D4F0 !important;
  border: 1px solid #00D4F0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none !important;
  padding: 14px 25px;
  border-radius: 3px;
}

.divider { height: 1px; line-height: 1px; font-size: 1px; background-color: #223047; border: 0; margin: 24px 0; }

/* Footer */
.footer { padding: 24px 40px 40px; border-top: 1px solid #223047; }
.footer p { color: #98A6BA; font-size: 12px; line-height: 1.6; margin: 0 0 8px; }
.footer a { color: #98A6BA; }

/* Mobile */
@media only screen and (max-width: 620px) {
  .wrapper { padding: 0 !important; }
  .section, .header, .footer, .pad { padding-left: 24px !important; padding-right: 24px !important; }
  .card { padding: 22px !important; }
  h1 { font-size: 28px !important; }
  h2 { font-size: 22px !important; }
  .lead { font-size: 17px !important; }
  .button, .button-outline { display: block !important; text-align: center !important; }
}

/* Keep brand colours when the client is in dark mode */
@media (prefers-color-scheme: dark) {
  body, .wrapper, .container { background-color: #080D16 !important; }
  .card { background-color: #111B2B !important; }
}
`

export function renderArticleEmail(a: ArticleEmailInput): string {
  const url = esc(a.url)
  const site = esc(a.siteUrl)

  const image = a.imageUrl
    ? `
          <tr>
            <td class="pad" style="padding:0 40px;">
              <a href="${url}">
                <img src="${esc(a.imageUrl)}" width="520" alt="${esc(a.imageAlt)}" style="width:100%;border-radius:4px;">
              </a>
            </td>
          </tr>`
    : ""

  const points = a.keyPoints.filter((p) => p.trim())
  const keyPoints = points.length
    ? `
          <tr>
            <td class="pad" style="padding:0 40px 32px;">
              <div class="card">
                <p class="eyebrow" style="margin-bottom:14px;">In this article</p>
                <ul style="margin-bottom:0;">
                  ${points.map((p) => `<li>${esc(p)}</li>`).join("\n                  ")}
                </ul>
              </div>
            </td>
          </tr>`
    : ""

  const excerpt = a.excerpt ? `<p>${esc(a.excerpt)}</p>` : ""
  const address = a.mailingAddress ? ` ${esc(a.mailingAddress)}` : ""

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${esc(a.title)} | VR Vector</title>
  <style>${STYLES}</style>
</head>
<body>
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">
    ${esc(a.summary)}
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" class="wrapper" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#080D16">
    <tr>
      <td align="center">
        <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#080D16">

          <tr>
            <td class="header" bgcolor="#080D16" style="background-color:#080D16;">
              <a href="${site}" style="text-decoration:none;">
                <img class="logo" src="${site}/brand/newsletter.png" width="180" height="27" alt="VR Vector" style="display:block;width:180px;height:auto;color:#FFFFFF;font: bold 20px Arial,sans-serif;">
              </a>
            </td>
          </tr>

          <tr>
            <td class="section">
              <p class="eyebrow">New article &middot; ${esc(a.category)}</p>
              <h1>${esc(a.title)}</h1>
              <p class="small muted">By ${esc(a.author)} &middot; ${esc(formatPublishDate(a.publishedAt))}${a.readMinutes ? ` &middot; ${a.readMinutes} min read` : ""}</p>
            </td>
          </tr>
${image}
          <tr>
            <td class="section"${a.imageUrl ? "" : ' style="padding-top:0;"'}>
              <p class="lead">${esc(a.summary)}</p>
              ${excerpt}

              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 8px;">
                <tr>
                  <td bgcolor="#00D4F0" style="border-radius:3px;">
                    <a class="button" href="${url}">Read the article</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
${keyPoints}
          <tr>
            <td class="footer">
              <p>You're receiving this because you signed up for VR Vector updates at vrvector.com.</p>
              <p>VR Vector is an independent publication. Not affiliated with or endorsed by any hardware manufacturer, platform, or media outlet.</p>
              <p>&copy; VR Vector. A StormXR LLC brand.${address}</p>
              <p><a href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a> &middot; <a href="${site}/privacy">Privacy</a></p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

/** Plain-text part, for clients that don't show HTML. */
export function renderArticleText(
  title: string,
  summary: string,
  url: string
): string {
  return `${title}\n\n${summary}\n\nRead the article: ${url}\n\nUnsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}\n`
}
