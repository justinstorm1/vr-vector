"use client"

import type { JSONContent } from "@tiptap/react"
import { useMutation, useQuery } from "convex/react"
import {
  ExternalLink,
  Eye,
  ImagePlus,
  Link2,
  Loader,
  Mail,
  RotateCw,
  Save,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"

import { DASHBOARD_PATH } from "@/components/admin/admin-shell"
import { writePreviewDraft } from "@/components/admin/article-preview"
import { ArticleImage } from "@/components/articles/article-image"
import { RichTextEditor } from "@/components/admin/editor/rich-text-editor"
import {
  Field,
  Input,
  Notice,
  Select,
  Textarea,
} from "@/components/admin/fields"
import {
  buttonDanger,
  buttonPrimary,
  buttonSecondary,
  errorMessage,
  panel,
  withIcon,
} from "@/components/admin/styles"
import { useUpload } from "@/components/admin/use-upload"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import {
  ARTICLES_PATH,
  DEFAULT_AUTHOR,
  PREVIEW_PATH,
  reservedSlugs,
  slugify,
} from "@/lib/articles"
import { cx } from "@/lib/cx"

/** `YYYY-MM-DD` ↔ epoch ms, pinned to noon UTC so the day never shifts. */
const toDateInput = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const fromDateInput = (value: string) => {
  const [y, m, d] = value.split("-").map(Number)
  return Date.UTC(y, m - 1, d, 12)
}
/** `datetime-local` value in the viewer's time zone. */
const toLocalDateTime = (ms: number) => {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000)
  return d.toISOString().slice(0, 16)
}

const manageCategories = (
  <Link href="/admin/categories" className="text-primary hover:underline">
    Manage
  </Link>
)

/** Names from the Categories page plus any already used on articles. */
function useCategories() {
  const categories = useQuery(api.categories.list)
  return React.useMemo(() => categories?.map((c) => c.name) ?? [], [categories])
}

/** Warns before leaving the page with unsaved changes. */
function useUnsavedGuard(dirty: boolean) {
  React.useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])
}

function Checkbox({
  checked,
  onChange,
  disabled,
  children,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <label
      className={cx(
        "flex items-start gap-3 text-sm text-text-primary",
        disabled && "opacity-60"
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
      />
      <span>{children}</span>
    </label>
  )
}

function HeaderImageField({
  value,
  onChange,
  onError,
}: {
  value: string
  onChange: (url: string) => void
  onError: (message: string) => void
}) {
  const { upload, uploading } = useUpload()
  const input = React.useRef<HTMLInputElement>(null)
  return (
    <Field
      label="Header image"
      htmlFor="headerImage"
      hint="Upload or paste a URL"
    >
      {value && (
        <div className="relative mb-3 aspect-video overflow-hidden rounded-[3px] border border-border">
          {/* Uploads get a resized copy; pasted links from other sites stay plain <img>. */}
          <ArticleImage src={value} sizes="(min-width: 768px) 640px, 100vw" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove header image"
            className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur hover:bg-background"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <Input
          id="headerImage"
          type="url"
          placeholder="https://…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className={cx(buttonSecondary, withIcon, "h-auto shrink-0 px-4")}
          disabled={uploading}
          onClick={() => input.current?.click()}
        >
          {uploading ? <Loader className="animate-spin" /> : <ImagePlus />}
          Upload
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            if (!file) return
            try {
              onChange(await upload(file))
            } catch (err) {
              onError(errorMessage(err, "Upload failed."))
            }
          }}
        />
      </div>
    </Field>
  )
}

/**
 * The "email subscribers" choice. Once the newsletter has gone out (or is on
 * its way) the checkbox is replaced by what happened, since it only ever
 * sends once per article.
 */
function NewsletterField({
  article,
  checked,
  onChange,
}: {
  article?: Doc<"articles">
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const settings = useQuery(api.articles.newsletterSettings)
  const retryEmail = useMutation(api.articles.retryEmail)
  const [retrying, setRetrying] = React.useState(false)
  const [retryError, setRetryError] = React.useState<string | null>(null)
  const status = article?.emailStatus

  let body: React.ReactNode
  if (status === "sent") {
    body = <p className="text-sm text-primary">Sent to subscribers.</p>
  } else if (status === "draft") {
    body = (
      <p className="text-sm text-text-secondary">
        Saved as a draft broadcast in Resend. Review and send it from the Resend
        dashboard.
      </p>
    )
  } else if (status === "queued") {
    body = (
      <p className="flex items-center gap-2 text-sm text-text-secondary">
        <Loader className="size-4 animate-spin" /> Sending…
      </p>
    )
  } else if (status === "failed" && article) {
    body = (
      <div className="space-y-3">
        <Notice tone="error">
          The email didn&apos;t go out
          {article.emailError ? `: ${article.emailError}` : "."}
        </Notice>
        {retryError && <Notice tone="error">{retryError}</Notice>}
        <button
          type="button"
          className={cx(buttonSecondary, withIcon, "h-10 w-full")}
          disabled={retrying}
          onClick={async () => {
            setRetrying(true)
            setRetryError(null)
            try {
              await retryEmail({ articleId: article._id })
            } catch (e) {
              setRetryError(errorMessage(e, "Couldn't retry the email."))
            } finally {
              setRetrying(false)
            }
          }}
        >
          {retrying ? <Loader className="animate-spin" /> : <RotateCw />}
          Try again
        </button>
      </div>
    )
  } else {
    body = (
      <>
        <Checkbox checked={checked} onChange={onChange}>
          Email subscribers when published
          <span className="mt-1 block text-[0.8125rem] text-text-secondary">
            Sends once to newsletter subscribers as soon as the article is live.
          </span>
        </Checkbox>
        {checked && settings && settings.missing.length > 0 && (
          <Notice tone="info">
            Email isn&apos;t set up yet. Set {settings.missing.join(", ")} in
            Convex, or the email will fail.
          </Notice>
        )}
      </>
    )
  }

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm font-medium text-text-primary">
        <Mail className="size-4 text-text-secondary" /> Newsletter
      </p>
      {body}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Write an article
// ---------------------------------------------------------------------------

type Status = "draft" | "published" | "scheduled"

export function WriteArticleForm({ article }: { article?: Doc<"articles"> }) {
  const router = useRouter()
  const categories = useCategories()
  const createArticle = useMutation(api.articles.createArticle)
  const updateArticle = useMutation(api.articles.updateArticle)

  const [title, setTitle] = React.useState(article?.title ?? "")
  const [slug, setSlug] = React.useState(article?.slug ?? "")
  const [slugEdited, setSlugEdited] = React.useState(!!article?.slug)
  const [excerpt, setExcerpt] = React.useState(article?.excerpt ?? "")
  const [author, setAuthor] = React.useState(article?.author ?? DEFAULT_AUTHOR)
  const [category, setCategory] = React.useState(article?.category ?? "")
  const [tags, setTags] = React.useState(article?.tags?.join(", ") ?? "")
  const [date, setDate] = React.useState(() =>
    toDateInput(article?.date ?? Date.now())
  )
  const [headerImage, setHeaderImage] = React.useState(
    article?.headerImage ?? ""
  )
  const [status, setStatus] = React.useState<Status>(
    article?.status ?? (article?.published ? "published" : "draft")
  )
  const [scheduledFor, setScheduledFor] = React.useState(
    article?.scheduledFor ? toLocalDateTime(article.scheduledFor) : ""
  )
  const [metaDescription, setMetaDescription] = React.useState(
    article?.metaDescription ?? ""
  )
  const [featured, setFeatured] = React.useState(article?.featured ?? false)
  const [emailSubscribers, setEmailSubscribers] = React.useState(
    article?.emailSubscribers ?? !article
  )
  const [content, setContent] = React.useState<JSONContent | null>(
    (article?.content as JSONContent | undefined) ?? null
  )

  const [dirty, setDirty] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  useUnsavedGuard(dirty)

  // Mark the form dirty whenever any field changes.
  const touch =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setDirty(true)
      setSaved(false)
    }

  const effectiveSlug = slugEdited ? slug : slugify(title)
  const slugError = reservedSlugs.includes(effectiveSlug)
    ? `"${effectiveSlug}" is reserved. Pick another slug.`
    : undefined

  const missing = [
    !title.trim() && "a title",
    !effectiveSlug && "a slug",
    !category.trim() && "a category",
    !author.trim() && "an author",
    status === "scheduled" && !scheduledFor && "a publish time",
  ].filter(Boolean)

  const tagList = React.useMemo(
    () =>
      tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [tags]
  )

  // Once a preview tab is open, keep it in sync with every edit.
  const [previewing, setPreviewing] = React.useState(false)
  const previewDraft = React.useMemo(
    () => ({
      title: title.trim() || "Untitled article",
      category: category.trim() || "Uncategorized",
      author: author.trim(),
      date: fromDateInput(date),
      excerpt: excerpt.trim() || undefined,
      headerImage: headerImage.trim() || undefined,
      content: content ?? { type: "doc", content: [] },
      tags: tagList,
    }),
    [title, category, author, date, excerpt, headerImage, content, tagList]
  )
  React.useEffect(() => {
    if (previewing) writePreviewDraft(previewDraft)
  }, [previewing, previewDraft])

  function openPreview() {
    writePreviewDraft(previewDraft)
    setPreviewing(true)
    window.open(PREVIEW_PATH, "article-preview")
  }

  async function save() {
    if (missing.length || slugError) return
    setSaving(true)
    setError(null)
    const fields = {
      title: title.trim(),
      slug: effectiveSlug,
      author: author.trim(),
      content: content ?? { type: "doc", content: [] },
      excerpt: excerpt.trim() || undefined,
      category: category.trim(),
      tags: tagList,
      featured,
      status,
      scheduledFor:
        status === "scheduled" ? new Date(scheduledFor).getTime() : undefined,
      date: fromDateInput(date),
      metaDescription: metaDescription.trim() || undefined,
      headerImage: headerImage.trim() || undefined,
      canonicalUrl: article?.canonicalUrl,
      emailSubscribers,
    }
    try {
      if (article) {
        await updateArticle({ articleId: article._id, ...fields })
        setDirty(false)
        setSaved(true)
      } else {
        await createArticle(fields)
        setDirty(false)
        router.push(DASHBOARD_PATH)
      }
    } catch (e) {
      setError(errorMessage(e, "Couldn't save the article."))
    } finally {
      setSaving(false)
    }
  }

  const publishing = status === "published" && !article?.published
  const willEmail =
    publishing && emailSubscribers && article?.emailStatus === undefined

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="min-w-0 space-y-5">
        <textarea
          aria-label="Title"
          placeholder="Article title"
          rows={2}
          value={title}
          onChange={(e) => touch(setTitle)(e.target.value)}
          className="w-full resize-none bg-transparent px-1 font-display text-3xl leading-tight font-semibold tracking-tight text-text-primary placeholder:text-text-secondary/50 focus:outline-none sm:text-4xl"
        />
        <Textarea
          aria-label="Excerpt"
          placeholder="A one or two sentence summary shown on the articles page and in the newsletter"
          rows={2}
          value={excerpt}
          onChange={(e) => touch(setExcerpt)(e.target.value)}
        />
        <RichTextEditor
          content={content}
          onChange={touch(setContent)}
          onError={setError}
        />
      </div>

      <aside className={cx(panel, "space-y-5 p-6 lg:sticky lg:top-6")}>
        {error && <Notice tone="error">{error}</Notice>}
        {saved && <Notice tone="success">Saved.</Notice>}

        <Field label="Status" htmlFor="status">
          <Select
            id="status"
            value={status}
            onChange={(e) => touch(setStatus)(e.target.value as Status)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
          </Select>
        </Field>
        {status === "scheduled" && (
          <Field label="Publish at" htmlFor="scheduledFor" hint="Your time">
            <Input
              id="scheduledFor"
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => touch(setScheduledFor)(e.target.value)}
            />
          </Field>
        )}

        <button
          type="button"
          className={cx(buttonPrimary, withIcon, "w-full")}
          disabled={saving || missing.length > 0 || !!slugError}
          onClick={save}
        >
          {saving ? <Loader className="animate-spin" /> : <Save />}
          {publishing
            ? willEmail
              ? "Publish and email"
              : "Publish"
            : article
              ? "Save changes"
              : "Save"}
        </button>
        {missing.length > 0 && (
          <p className="text-[0.8125rem] text-text-secondary">
            Add {missing.join(", ")} to save.
          </p>
        )}
        <button
          type="button"
          className={cx(buttonSecondary, withIcon, "w-full")}
          onClick={openPreview}
        >
          <Eye />
          Preview
        </button>

        <hr className="border-border" />
        <NewsletterField
          article={article}
          checked={emailSubscribers}
          onChange={touch(setEmailSubscribers)}
        />
        <hr className="border-border" />

        <Field
          label="Slug"
          htmlFor="slug"
          hint={slugEdited ? undefined : "From title"}
          error={slugError}
        >
          <Input
            id="slug"
            value={effectiveSlug}
            onChange={(e) => {
              setSlugEdited(true)
              touch(setSlug)(slugify(e.target.value))
            }}
          />
          <p className="mt-1.5 truncate text-[0.8125rem] text-text-secondary">
            {ARTICLES_PATH}/{effectiveSlug || "…"}
          </p>
        </Field>
        <Field label="Category" htmlFor="category" hint={manageCategories}>
          <Input
            id="category"
            list="category-options"
            value={category}
            onChange={(e) => touch(setCategory)(e.target.value)}
          />
          <datalist id="category-options">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Author" htmlFor="author">
            <Input
              id="author"
              value={author}
              onChange={(e) => touch(setAuthor)(e.target.value)}
            />
          </Field>
          <Field label="Date" htmlFor="date">
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => touch(setDate)(e.target.value)}
            />
          </Field>
        </div>
        <HeaderImageField
          value={headerImage}
          onChange={touch(setHeaderImage)}
          onError={setError}
        />
        <Field label="Tags" htmlFor="tags" hint="Comma separated">
          <Input
            id="tags"
            value={tags}
            onChange={(e) => touch(setTags)(e.target.value)}
          />
        </Field>
        <Field label="SEO description" htmlFor="metaDescription">
          <Textarea
            id="metaDescription"
            rows={3}
            value={metaDescription}
            onChange={(e) => touch(setMetaDescription)(e.target.value)}
          />
        </Field>
        <Checkbox checked={featured} onChange={touch(setFeatured)}>
          Featured article
        </Checkbox>

        {article && (
          <>
            <hr className="border-border" />
            <ConvertToLinkField article={article} dirty={dirty} />
          </>
        )}
      </aside>
    </div>
  )
}

/**
 * Turns a written article into a link to the same article on another site.
 * One way only, so it asks for confirmation first.
 */
function ConvertToLinkField({
  article,
  dirty,
}: {
  article: Doc<"articles">
  dirty: boolean
}) {
  const convert = useMutation(api.articles.convertToLinkArticle)
  const dialog = React.useRef<HTMLDialogElement>(null)
  const [link, setLink] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const validLink = React.useMemo(() => {
    try {
      const url = new URL(link.trim())
      return url.protocol === "https:" || url.protocol === "http:"
    } catch {
      return false
    }
  }, [link])

  function close() {
    if (busy) return
    dialog.current?.close()
  }

  async function confirm() {
    if (!validLink) return
    setBusy(true)
    setError(null)
    try {
      // The edit page swaps to the link form once the article changes.
      await convert({ articleId: article._id, link: link.trim() })
      dialog.current?.close()
    } catch (e) {
      setError(errorMessage(e, "Couldn't change the article."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm font-medium text-text-primary">
        <Link2 className="size-4 text-text-secondary" /> Published on another
        site?
      </p>
      <p className="text-[0.8125rem] text-text-secondary">
        Replace this article with a link to where it was published.
      </p>
      <button
        type="button"
        className={cx(buttonDanger, withIcon, "h-10 w-full")}
        onClick={() => {
          setError(null)
          dialog.current?.showModal()
        }}
      >
        <Link2 />
        Change to a link
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="convert-title"
        onCancel={(e) => busy && e.preventDefault()}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[4px] border border-border bg-surface p-0 text-text-primary backdrop:bg-background/80 backdrop:backdrop-blur-sm"
      >
        <div className="space-y-5 p-6">
          <div className="flex items-start gap-3">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-danger" />
            <div className="space-y-2">
              <h2
                id="convert-title"
                className="font-display text-xl font-semibold tracking-tight"
              >
                Change to a link?
              </h2>
              <p className="text-sm text-text-secondary">
                This can&apos;t be undone. The written text, slug, tags, SEO
                description and featured setting will be removed, and the
                article will link to the other site instead. Its page on this
                site will stop working.
              </p>
              {dirty && (
                <p className="text-sm text-danger">
                  Your unsaved changes will be lost.
                </p>
              )}
            </div>
          </div>

          <Field label="Link to the article" htmlFor="convert-link">
            <Input
              id="convert-link"
              type="url"
              placeholder="https://…"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && confirm()}
            />
          </Field>

          {error && <Notice tone="error">{error}</Notice>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={cx(buttonSecondary, "h-10")}
              disabled={busy}
              onClick={close}
            >
              Cancel
            </button>
            <button
              type="button"
              className={cx(
                buttonDanger,
                withIcon,
                "h-10 bg-danger/10 hover:border-danger"
              )}
              disabled={!validLink || busy}
              onClick={confirm}
            >
              {busy ? <Loader className="animate-spin" /> : <Link2 />}
              Change to a link
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Import a link to an article published elsewhere
// ---------------------------------------------------------------------------

type Meta = {
  title?: string
  image?: string
  author?: string
  category?: string
  description?: string
  date?: string
  url?: string
  error?: string
}

export function ImportArticleForm({ article }: { article?: Doc<"articles"> }) {
  const router = useRouter()
  const categories = useCategories()
  const addLinkArticle = useMutation(api.articles.addLinkArticle)
  const updateLinkArticle = useMutation(api.articles.updateLinkArticle)

  const [link, setLink] = React.useState(article?.link ?? "")
  const [title, setTitle] = React.useState(article?.title ?? "")
  const [author, setAuthor] = React.useState(article?.author ?? "")
  const [category, setCategory] = React.useState(article?.category ?? "")
  const [excerpt, setExcerpt] = React.useState(article?.excerpt ?? "")
  const [date, setDate] = React.useState(() =>
    toDateInput(article?.date ?? Date.now())
  )
  const [headerImage, setHeaderImage] = React.useState(
    article?.headerImage ?? ""
  )
  const [published, setPublished] = React.useState(article?.published ?? true)
  const [emailSubscribers, setEmailSubscribers] = React.useState(
    article?.emailSubscribers ?? false
  )

  const [fetching, setFetching] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const [dirty, setDirty] = React.useState(false)
  useUnsavedGuard(dirty)

  const fetchMeta = React.useCallback(async (url: string) => {
    setFetching(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/article-meta?url=${encodeURIComponent(url)}`
      )
      const data = (await res.json().catch(() => ({}))) as Meta
      if (!res.ok) throw new Error(data.error ?? "Couldn't read that page.")
      if (data.url) setLink(data.url)
      if (data.title) setTitle(data.title)
      if (data.author) setAuthor(data.author)
      if (data.category) setCategory(data.category)
      if (data.description) setExcerpt(data.description)
      if (data.image) setHeaderImage(data.image)
      if (data.date) setDate(data.date)
      setDirty(true)
    } catch (e) {
      setError(errorMessage(e, "Couldn't read that page."))
    } finally {
      setFetching(false)
    }
  }, [])

  // Fill in the details as soon as a full link is pasted (new imports only).
  React.useEffect(() => {
    if (article) return
    let url: URL
    try {
      url = new URL(link)
    } catch {
      return
    }
    if (url.protocol !== "https:" || !url.hostname.includes(".")) return
    const timeout = setTimeout(() => fetchMeta(link), 600)
    return () => clearTimeout(timeout)
    // Only refetch when the link itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link])

  const touch =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setDirty(true)
      setSaved(false)
    }

  const ready = link.trim() && title.trim() && author.trim() && category.trim()

  async function save() {
    if (!ready) return
    setSaving(true)
    setError(null)
    const fields = {
      link: link.trim(),
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      headerImage: headerImage.trim() || undefined,
      excerpt: excerpt.trim() || undefined,
      date: fromDateInput(date),
      published,
      emailSubscribers,
    }
    try {
      if (article) {
        await updateLinkArticle({ articleId: article._id, ...fields })
        setDirty(false)
        setSaved(true)
      } else {
        await addLinkArticle(fields)
        setDirty(false)
        router.push(DASHBOARD_PATH)
      }
    } catch (e) {
      setError(errorMessage(e, "Couldn't save the article."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className={cx(panel, "space-y-5 p-6 sm:p-8")}>
        <Field
          label="Article link"
          htmlFor="link"
          hint={
            fetching ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader className="size-3 animate-spin" /> Reading page…
              </span>
            ) : (
              "Paste a link and the details fill in"
            )
          }
        >
          <div className="flex gap-2">
            <Input
              id="link"
              type="url"
              placeholder="https://…"
              value={link}
              onChange={(e) => touch(setLink)(e.target.value)}
            />
            <button
              type="button"
              className={cx(buttonSecondary, withIcon, "h-auto shrink-0 px-4")}
              disabled={!link || fetching}
              onClick={() => fetchMeta(link)}
              title="Fetch details again"
            >
              <Sparkles />
              Fetch
            </button>
            {link && (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open link"
                className="flex w-12 shrink-0 items-center justify-center rounded-[3px] border border-border text-text-secondary hover:border-text-secondary hover:text-text-primary"
              >
                <ExternalLink className="size-4" />
              </a>
            )}
          </div>
        </Field>

        {error && <Notice tone="error">{error}</Notice>}
        {saved && <Notice tone="success">Saved.</Notice>}

        <div className={cx("space-y-5", fetching && "opacity-60")}>
          <HeaderImageField
            value={headerImage}
            onChange={touch(setHeaderImage)}
            onError={setError}
          />
          <Field label="Title" htmlFor="title">
            <Textarea
              id="title"
              rows={2}
              value={title}
              onChange={(e) => touch(setTitle)(e.target.value)}
            />
          </Field>
          <Field label="Summary" htmlFor="excerpt" hint="Optional">
            <Textarea
              id="excerpt"
              rows={3}
              value={excerpt}
              onChange={(e) => touch(setExcerpt)(e.target.value)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Author" htmlFor="author">
              <Input
                id="author"
                value={author}
                onChange={(e) => touch(setAuthor)(e.target.value)}
              />
            </Field>
            <Field label="Date" htmlFor="date">
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => touch(setDate)(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Category" htmlFor="category" hint={manageCategories}>
            <Input
              id="category"
              list="import-category-options"
              value={category}
              onChange={(e) => touch(setCategory)(e.target.value)}
            />
            <datalist id="import-category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Checkbox checked={published} onChange={touch(setPublished)}>
            Published (show it on the articles page)
          </Checkbox>
          <hr className="border-border" />
          <NewsletterField
            article={article}
            checked={emailSubscribers}
            onChange={touch(setEmailSubscribers)}
          />
        </div>
      </div>

      <button
        type="button"
        className={cx(buttonPrimary, withIcon, "w-full")}
        disabled={!ready || saving || fetching}
        onClick={save}
      >
        {saving ? <Loader className="animate-spin" /> : <Save />}
        {article ? "Save changes" : "Add article"}
      </button>
    </div>
  )
}
