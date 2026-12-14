import Link from "next/link"

import { Logo } from "@/components/brand/logo"

/** Centered card used by the sign-in pages. */
export function AuthCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <Link href="/" className="-m-1 mb-10 p-1">
        <Logo className="w-[158px]" />
      </Link>
      <div className="w-full max-w-sm rounded-[4px] border border-border bg-surface/60 p-7 sm:p-8">
        <h1 className="mb-5 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  )
}
