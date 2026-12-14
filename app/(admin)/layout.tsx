import type { Metadata } from "next"
import { Suspense } from "react"

import { ConvexAuthNextjsServerProvider } from "@/lib/auth/nextjs"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/**
 * Sign-in and admin pages. Only these pages load the auth provider, so the
 * public site stays static and never depends on Convex Auth.
 */
export default function AdminGroupLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense>
      <ConvexAuthNextjsServerProvider>
        {children}
      </ConvexAuthNextjsServerProvider>
    </Suspense>
  )
}
