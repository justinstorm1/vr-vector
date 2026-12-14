import { ChevronDown } from "lucide-react"

import { field } from "@/components/admin/styles"
import { cx } from "@/lib/cx"

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string
  htmlFor: string
  hint?: React.ReactNode
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-2 flex justify-between gap-4 text-sm font-medium text-text-primary"
      >
        {label}
        {hint && (
          <span className="text-[0.8125rem] font-normal text-text-secondary">
            {hint}
          </span>
        )}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  )
}

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cx(field, className)} {...props} />
}

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return <textarea className={cx(field, "resize-y", className)} {...props} />
}

export function Select({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cx(field, "appearance-none pr-10", className)}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-text-secondary"
      />
    </div>
  )
}

/** Small inline status line used for save results and errors. */
export function Notice({
  tone,
  children,
}: {
  tone: "error" | "success" | "info"
  children: React.ReactNode
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "rounded-[3px] border px-4 py-3 text-sm",
        tone === "error" && "border-danger/40 bg-danger/10 text-danger",
        tone === "success" && "border-primary/30 bg-primary/10 text-primary",
        tone === "info" && "border-border bg-surface text-text-secondary"
      )}
    >
      {children}
    </div>
  )
}

/** Published / draft / scheduled pill. */
export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cx(
        "rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold tracking-wider uppercase ring-1",
        status === "published" && "bg-primary/15 text-primary ring-primary/40",
        status === "scheduled" &&
          "bg-secondary/15 text-[#8fa8ff] ring-secondary/50",
        status === "draft" && "bg-white/5 text-text-secondary ring-border"
      )}
    >
      {status}
    </span>
  )
}
