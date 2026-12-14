import type { Metadata } from "next"

import { ArticlePreview } from "@/components/admin/article-preview"

export const metadata: Metadata = {
  title: "Article preview",
  robots: { index: false, follow: false },
}

/** Live preview of the article being edited. Reads the draft from this browser. */
export default function ArticlePreviewPage() {
  return <ArticlePreview />
}
