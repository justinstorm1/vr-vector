"use client"

import { useQuery } from "convex/react"
import { ArrowLeft, Loader } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { DASHBOARD_PATH } from "@/components/admin/admin-shell"
import {
  ImportArticleForm,
  WriteArticleForm,
} from "@/components/admin/article-forms"
import { panel } from "@/components/admin/styles"
import { api } from "@/convex/_generated/api"
import { cx } from "@/lib/cx"

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>()
  const article = useQuery(api.articles.getArticleForEdit, { articleId: id })

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={DASHBOARD_PATH}
          className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="size-4" />
          All articles
        </Link>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight">
          Edit article
        </h1>
      </div>

      {article === undefined ? (
        <div className="flex justify-center py-24">
          <Loader className="size-6 animate-spin text-text-secondary" />
          <span className="sr-only">Loading</span>
        </div>
      ) : article === null ? (
        <p className={cx(panel, "p-10 text-center text-text-secondary")}>
          This article doesn&apos;t exist, or was deleted.
        </p>
      ) : article.source === "link" ? (
        // key resets the form if a different article loads.
        <ImportArticleForm key={article._id} article={article} />
      ) : (
        <WriteArticleForm key={article._id} article={article} />
      )}
    </div>
  )
}
