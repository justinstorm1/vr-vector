"use client"

import { useAuthActions } from "@convex-dev/auth/react"
import { useConvexAuth } from "convex/react"
import {
  Activity,
  ExternalLink,
  LayoutGrid,
  LogOut,
  Plus,
  Tags,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"

import { Logo } from "@/components/brand/logo"
import { ARTICLES_PATH } from "@/lib/articles"
import { cx } from "@/lib/cx"

export const DASHBOARD_PATH = "/admin"
const SIGN_IN_PATH = "/sign-in"

// `short` is the label under the icon in the phone-width tab bar.
const links = [
  {
    href: DASHBOARD_PATH,
    label: "Dashboard",
    short: "Articles",
    icon: LayoutGrid,
  },
  {
    href: "/admin/articles/new",
    label: "New article",
    short: "New",
    icon: Plus,
  },
  {
    href: "/admin/categories",
    label: "Categories",
    short: "Topics",
    icon: Tags,
  },
  {
    href: "/admin/activity",
    label: "Activity",
    short: "Activity",
    icon: Activity,
  },
]

function isActive(pathname: string, href: string) {
  if (href === DASHBOARD_PATH) {
    // The dashboard owns /admin and the article edit pages.
    return (
      pathname === href ||
      (pathname.startsWith("/admin/articles/") &&
        pathname !== "/admin/articles/new")
    )
  }
  return pathname.startsWith(href)
}

const actionClass =
  "inline-flex size-10 items-center justify-center gap-2 rounded-[3px] text-sm text-text-secondary transition-colors hover:bg-white/5 hover:text-text-primary sm:w-auto sm:px-3"

/**
 * Admin header and nav. The server layout has already checked the account;
 * this only sends you back to sign in if the session ends while a tab is
 * open.
 */
export function AdminShell({
  email,
  children,
}: {
  email?: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { signOut } = useAuthActions()
  const [signingOut, setSigningOut] = React.useState(false)

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace(SIGN_IN_PATH)
  }, [isAuthenticated, isLoading, router])

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border">
        <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
          <Link
            href={DASHBOARD_PATH}
            className="-m-1 flex shrink-0 items-center gap-3 p-1"
          >
            <Logo variant="symbol" className="w-8" alt="" />
            <span className="text-sm font-semibold tracking-wide text-text-primary">
              VR Vector admin
            </span>
          </Link>

          {/*
            Phones: a full-width row of icon-over-label tabs.
            sm and up: inline tabs beside the brand.
          */}
          <nav
            aria-label="Admin"
            className="order-3 grid w-full grid-cols-4 gap-1 sm:order-2 sm:flex sm:w-auto sm:flex-1"
          >
            {links.map((l) => {
              const active = isActive(pathname, l.href)
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex min-w-0 flex-col items-center gap-1 rounded-[3px] px-1 py-2 text-[0.7rem] transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-sm sm:whitespace-nowrap",
                    active
                      ? "bg-white/8 text-text-primary"
                      : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                  )}
                >
                  <l.icon className="size-4.5 shrink-0 sm:size-4" />
                  <span className="max-w-full truncate sm:hidden">
                    {l.short}
                  </span>
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="order-2 ml-auto flex shrink-0 items-center gap-1 sm:order-3">
            {email && (
              <span className="mr-2 hidden text-sm text-text-secondary xl:inline">
                {email}
              </span>
            )}
            <Link
              href={ARTICLES_PATH}
              target="_blank"
              aria-label="View site"
              title="View site"
              className={actionClass}
            >
              <ExternalLink className="size-4" />
              <span className="hidden md:inline">View site</span>
            </Link>
            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              disabled={signingOut}
              onClick={async () => {
                setSigningOut(true)
                await signOut()
                window.location.replace(SIGN_IN_PATH)
              }}
              className={cx(actionClass, "disabled:opacity-60")}
            >
              <LogOut className="size-4" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="container-page py-8 sm:py-12">{children}</main>
    </div>
  )
}
