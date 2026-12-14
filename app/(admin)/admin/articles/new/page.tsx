"use client"

import { Link2, PenLine } from "lucide-react"
import * as React from "react"

import {
  ImportArticleForm,
  WriteArticleForm,
} from "@/components/admin/article-forms"
import { cx } from "@/lib/cx"

const modes = [
  { value: "write", label: "Write an article", icon: PenLine },
  { value: "import", label: "Import a link", icon: Link2 },
] as const

export default function NewArticlePage() {
  const [mode, setMode] = React.useState<"write" | "import">("write")

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          New article
        </h1>
        <div
          role="tablist"
          aria-label="How to add the article"
          className="inline-flex rounded-[4px] border border-border p-1"
        >
          {modes.map((m) => (
            <button
              key={m.value}
              type="button"
              role="tab"
              aria-selected={mode === m.value}
              onClick={() => setMode(m.value)}
              className={cx(
                "inline-flex items-center gap-2 rounded-[3px] px-4 py-2 text-sm transition-colors",
                mode === m.value
                  ? "bg-primary font-semibold text-background"
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              <m.icon className="size-4" />
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel">
        {mode === "write" ? <WriteArticleForm /> : <ImportArticleForm />}
      </div>
    </div>
  )
}
