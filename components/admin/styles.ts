/** Shared class names for the admin pages. */

export const field =
  "w-full rounded-[3px] border border-border bg-surface px-4 py-3 text-[0.9375rem] text-text-primary placeholder:text-text-secondary/60 transition-colors focus:border-primary focus:outline-none disabled:opacity-60"

export const label = "mb-2 block text-sm font-medium text-text-primary"

export const hint =
  "mt-1.5 text-[0.8125rem] leading-relaxed text-text-secondary"

export const buttonPrimary =
  "inline-flex h-11 items-center justify-center rounded-[3px] bg-primary px-5 text-sm font-semibold text-background transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"

export const buttonSecondary =
  "inline-flex h-11 items-center justify-center rounded-[3px] border border-border px-5 text-sm font-medium text-text-primary transition-colors hover:border-text-secondary disabled:cursor-not-allowed disabled:opacity-60"

export const buttonDanger =
  "inline-flex h-11 items-center justify-center rounded-[3px] border border-danger/40 px-5 text-sm font-medium text-danger transition-colors hover:border-danger disabled:cursor-not-allowed disabled:opacity-60"

export const panel = "rounded-[4px] border border-border bg-surface"

/** Icon + text buttons: lay out and size lucide icons. */
export const withIcon = "gap-2 [&_svg]:size-4 [&_svg]:shrink-0"

/**
 * A message fit to show an admin: the text of a ConvexError thrown by our
 * functions, a plain client-side error (an upload, say), or the fallback.
 */
export function errorMessage(
  error: unknown,
  fallback = "Something went wrong. Try again."
): string {
  if (
    error &&
    typeof error === "object" &&
    "data" in error &&
    typeof error.data === "string"
  ) {
    return error.data
  }
  if (error instanceof Error) {
    const thrown = error.message.match(/Uncaught Error: (.*?)(?:\n|$)/)?.[1]
    if (thrown) return thrown
    if (!error.message.startsWith("[CONVEX")) return error.message
  }
  return fallback
}
