"use client"

import { usePaginatedQuery } from "convex/react"
import {
  CalendarClock,
  Clock,
  Eye,
  EyeOff,
  Loader,
  Mail,
  Pencil,
  Plus,
  Tag,
  Trash2,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"

import { buttonSecondary, panel } from "@/components/admin/styles"
import { api } from "@/convex/_generated/api"
import type { ActivityAction } from "@/convex/activity"
import type { Doc } from "@/convex/_generated/dataModel"
import { cx } from "@/lib/cx"

const PAGE_SIZE = 30

const actions: Record<
  ActivityAction,
  { verb: string; icon: LucideIcon; tone?: "good" | "bad" }
> = {
  "article.create": { verb: "created", icon: Plus },
  "article.update": { verb: "edited", icon: Pencil },
  "article.publish": { verb: "published", icon: Eye, tone: "good" },
  "article.unpublish": { verb: "unpublished", icon: EyeOff },
  "article.schedule": { verb: "scheduled", icon: CalendarClock },
  "article.autopublish": {
    verb: "published on schedule",
    icon: Clock,
    tone: "good",
  },
  "article.delete": { verb: "deleted", icon: Trash2, tone: "bad" },
  "article.email": { verb: "updated the newsletter for", icon: Mail },
  "category.create": { verb: "added the category", icon: Tag },
  "category.rename": { verb: "renamed a category to", icon: Tag },
  "category.delete": {
    verb: "deleted the category",
    icon: Trash2,
    tone: "bad",
  },
}

function formatWhen(ms: number) {
  return new Date(ms).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

function dayLabel(ms: number) {
  const day = new Date(ms).toDateString()
  const today = new Date()
  if (day === today.toDateString()) return "Today"
  today.setDate(today.getDate() - 1)
  if (day === today.toDateString()) return "Yesterday"
  return new Date(ms).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export default function ActivityPage() {
  const { results, status, loadMore } = usePaginatedQuery(
    api.activity.list,
    {},
    { initialNumItems: PAGE_SIZE }
  )

  if (status === "LoadingFirstPage") {
    return (
      <div className="flex justify-center py-24">
        <Loader className="size-6 animate-spin text-text-secondary" />
      </div>
    )
  }

  // Group consecutive entries by calendar day.
  const days: { label: string; entries: Doc<"activity">[] }[] = []
  for (const entry of results) {
    const label = dayLabel(entry._creationTime)
    if (days.at(-1)?.label !== label) days.push({ label, entries: [] })
    days.at(-1)!.entries.push(entry)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Activity
        </h1>
        <p className="mt-3 text-text-secondary">
          Who changed what in the admin, newest first.
        </p>
      </div>

      {results.length === 0 ? (
        <p className={cx(panel, "p-10 text-center text-text-secondary")}>
          Nothing yet. Changes to articles and categories will show up here.
        </p>
      ) : (
        days.map((day) => (
          <section key={day.label}>
            <h2 className="mb-3 text-[0.8125rem] font-semibold tracking-wider text-text-secondary uppercase">
              {day.label}
            </h2>
            <ul className={cx(panel, "divide-y divide-border")}>
              {day.entries.map((entry) => (
                <ActivityRow key={entry._id} entry={entry} />
              ))}
            </ul>
          </section>
        ))
      )}

      {status !== "Exhausted" && results.length > 0 && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={status === "LoadingMore"}
            onClick={() => loadMore(PAGE_SIZE)}
            className={buttonSecondary}
          >
            {status === "LoadingMore" ? (
              <Loader className="size-4 animate-spin" />
            ) : (
              "Load older activity"
            )}
          </button>
        </div>
      )}
    </div>
  )
}

function ActivityRow({ entry }: { entry: Doc<"activity"> }) {
  const meta = actions[entry.action as ActivityAction] ?? {
    verb: entry.action,
    icon: Pencil,
  }
  const actor = entry.actorId
    ? (entry.actorEmail ?? "A deleted account")
    : "System"
  const isArticle = entry.action.startsWith("article.")
  const editHref =
    isArticle && entry.action !== "article.delete" && entry.targetId
      ? `/admin/articles/${entry.targetId}`
      : undefined
  const title = entry.targetTitle ?? "an untitled item"

  return (
    <li className="flex items-start gap-4 p-4">
      <span
        className={cx(
          "flex size-9 shrink-0 items-center justify-center rounded-[3px] ring-1 ring-border",
          meta.tone === "good" && "bg-primary/15 text-primary",
          meta.tone === "bad" && "bg-danger/15 text-danger",
          !meta.tone && "bg-white/5 text-text-secondary"
        )}
      >
        <meta.icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-relaxed">
          <span className="font-medium">{actor}</span>{" "}
          <span className="text-text-secondary">{meta.verb}</span>{" "}
          {editHref ? (
            <Link
              href={editHref}
              className="font-medium text-primary hover:underline"
            >
              {isArticle ? `“${title}”` : title}
            </Link>
          ) : (
            <span className="font-medium">
              {isArticle ? `“${title}”` : title}
            </span>
          )}
        </p>
        {(entry.detail || entry.scheduledFor) && (
          <p className="mt-0.5 text-[0.8125rem] text-text-secondary">
            {entry.scheduledFor
              ? `Goes live ${formatWhen(entry.scheduledFor)}`
              : entry.detail}
          </p>
        )}
      </div>
      <time
        dateTime={new Date(entry._creationTime).toISOString()}
        title={formatWhen(entry._creationTime)}
        className="shrink-0 text-[0.8125rem] text-text-secondary tabular-nums"
      >
        {new Date(entry._creationTime).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })}
      </time>
    </li>
  )
}
