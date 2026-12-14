import Link from "next/link"

import { Logo } from "@/components/brand/logo"

export default function NotFound() {
  return (
    <main className="container-page flex min-h-svh flex-col items-start justify-center gap-8">
      <Link href="/">
        <Logo className="w-[158px] md:w-[210px]" />
      </Link>
      <div>
        <p className="font-mono text-sm text-text-secondary">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
          This page is out of bounds.
        </h1>
      </div>
      <Link
        href="/"
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        Return to the home page
      </Link>
    </main>
  )
}
