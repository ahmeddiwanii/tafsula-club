import Link from "next/link"
import { type ReactNode } from "react"
import { cn } from "@/lib/utils"

export function MemberPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1
          className="text-3xl font-semibold tracking-tight text-jasmine sm:text-4xl"
          style={{ fontFamily: "Fraunces, serif" }}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-jasmine/55 sm:text-[15px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  )
}

export function MemberPanel({
  children,
  className,
  padding = "md",
}: {
  children: ReactNode
  className?: string
  padding?: "sm" | "md" | "lg" | "none"
}) {
  const pad =
    padding === "none"
      ? ""
      : padding === "sm"
        ? "p-4"
        : padding === "lg"
          ? "p-6 sm:p-8"
          : "p-5 sm:p-6"

  return (
    <div
      className={cn(
        "rounded-2xl border border-jasmine/10 bg-jasmine/[0.03] shadow-[0_12px_40px_-24px_rgba(0,0,0,0.65)]",
        pad,
        className
      )}
    >
      {children}
    </div>
  )
}

export function MemberSectionTitle({
  title,
  action,
}: {
  title: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold tracking-tight text-jasmine sm:text-xl">{title}</h2>
      {action}
    </div>
  )
}

export function MemberStat({
  label,
  value,
}: {
  label: string
  value: string | number
}) {
  return (
    <div className="rounded-2xl border border-jasmine/10 bg-jasmine/[0.03] px-4 py-3 text-center sm:px-5 sm:py-4">
      <p className="text-xs text-jasmine/45">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-jasmine">{value}</p>
    </div>
  )
}

type ChipTone = "neutral" | "ok" | "wait" | "warn" | "urgent"

const chipTone: Record<ChipTone, string> = {
  neutral: "bg-jasmine/10 text-jasmine/70",
  ok: "bg-tile/25 text-[#9fd4cf]",
  wait: "bg-saffron/20 text-[#f0c56a]",
  warn: "bg-copper/25 text-[#e0a57a]",
  urgent: "bg-pomegranate/25 text-[#f0a0a8]",
}

export function MemberChip({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode
  tone?: ChipTone
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        chipTone[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function MemberButton({
  children,
  variant = "primary",
  className,
  href,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger"
  href?: string
}) {
  const styles =
    variant === "primary"
      ? "bg-pomegranate text-jasmine hover:bg-pomegranate/90 shadow-[0_8px_24px_-12px_rgba(156,28,40,0.8)]"
      : variant === "secondary"
        ? "border border-jasmine/15 bg-jasmine/[0.04] text-jasmine hover:bg-jasmine/[0.08]"
        : variant === "danger"
          ? "border border-pomegranate/30 bg-pomegranate/10 text-[#f0a0a8] hover:bg-pomegranate/20"
          : "text-jasmine/60 hover:bg-jasmine/[0.06] hover:text-jasmine"

  const cls = cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-50",
    styles,
    className
  )

  if (href) {
    return (
      <Link href={href} className={cn(cls, "no-underline")}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" className={cls} {...props}>
      {children}
    </button>
  )
}

export function MemberEmpty({
  title,
  body,
  action,
}: {
  title: string
  body?: string
  action?: ReactNode
}) {
  return (
    <MemberPanel className="flex flex-col items-start gap-3 text-left sm:items-center sm:text-center">
      <p className="text-base font-semibold text-jasmine">{title}</p>
      {body ? <p className="max-w-md text-sm leading-relaxed text-jasmine/50">{body}</p> : null}
      {action}
    </MemberPanel>
  )
}

export function MemberLoading() {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-jasmine/15 border-t-pomegranate" />
    </div>
  )
}

export function priorityTone(priority?: string): ChipTone {
  if (priority === "URGENT") return "urgent"
  if (priority === "HIGH") return "warn"
  if (priority === "MEDIUM") return "wait"
  return "neutral"
}

export function statusTone(status?: string): ChipTone {
  const s = (status || "").toUpperCase()
  if (s === "COMPLETED" || s === "ACCEPTED" || s === "APPROVED" || s === "DONE") return "ok"
  if (s === "IN_PROGRESS" || s === "PENDING" || s === "OPEN") return "wait"
  if (s === "BLOCKED" || s === "REJECTED" || s === "CANCELLED") return "urgent"
  return "neutral"
}

export function friendlyStatus(status?: string) {
  const map: Record<string, string> = {
    OPEN: "Open",
    IN_PROGRESS: "In progress",
    COMPLETED: "Done",
    BLOCKED: "Blocked",
    PENDING: "Waiting",
    ACCEPTED: "Accepted",
    REJECTED: "Declined",
    APPROVED: "Approved",
    URGENT: "Urgent",
    HIGH: "High",
    MEDIUM: "Medium",
    LOW: "Low",
  }
  return map[(status || "").toUpperCase()] || status || "—"
}
