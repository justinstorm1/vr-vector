import { fetchQuery } from "convex/nextjs"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AdminShell } from "@/components/admin/admin-shell"
import { api } from "@/convex/_generated/api"
import { convexAuthNextjsAccessToken } from "@/lib/auth/nextjs"

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | VR Vector Admin" },
}

/**
 * Server-side gate for every /admin page. Convex checks the signature and
 * the admin list; anyone else gets a 404, so the admin doesn't advertise
 * itself. The Convex functions check again on every call.
 */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const token = await convexAuthNextjsAccessToken()
  const me = token
    ? await fetchQuery(api.users.me, {}, { token }).catch(() => null)
    : null
  if (!me) notFound()

  return <AdminShell email={me.email}>{children}</AdminShell>
}
