"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Building2, Check, ChevronDown } from "lucide-react"
import { toast } from "sonner"
import { useSession } from "next-auth/react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Membership = {
  organizationId: string
  name: string
  status: string
  role?: string
  isActive: boolean
}

export function OrgSwitcher({
  className = "",
  compact = false,
  variant = "dark",
}: {
  className?: string
  compact?: boolean
  /** dark = member dashboard; light = HR white header */
  variant?: "dark" | "light"
}) {
  const router = useRouter()
  const { data: session } = useSession()
  const [items, setItems] = useState<Membership[]>([])
  const [activeName, setActiveName] = useState("Your clubs")
  const [switching, setSwitching] = useState(false)

  const load = async () => {
    try {
      const res = await fetch("/api/memberships")
      if (!res.ok) return
      const data = await res.json()
      const list: Membership[] = data.memberships || []
      setItems(list)
      const active = list.find((m) => m.isActive)
      if (active) setActiveName(active.name)
      else if (list[0]) setActiveName(list[0].name)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    load()
  }, [session?.user?.organizationId])

  const switchTo = async (organizationId: string) => {
    if (switching) return
    setSwitching(true)
    try {
      const res = await fetch("/api/memberships/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Could not switch club")
        return
      }
      toast.success("Switched organization")
      window.location.href = data.redirectTo || "/dashboard"
    } catch {
      toast.error("Could not switch club")
    } finally {
      setSwitching(false)
    }
  }

  const isLight = variant === "light"
  const triggerCls = isLight
    ? "border-soot/15 bg-white text-soot hover:bg-jasmine/60"
    : "border-jasmine/15 bg-jasmine/[0.04] text-jasmine"
  const idleCls = isLight ? "text-soot/80" : "text-jasmine/80"
  const mutedIcon = isLight ? "text-soot/40" : "text-jasmine/40"

  if (items.length === 0) {
    return compact ? null : (
      <div className={`flex items-center gap-2 text-sm ${idleCls} ${className}`}>
        <Building2 className={`h-4 w-4 ${mutedIcon}`} />
        <span className="truncate font-semibold">Organizations</span>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`flex max-w-[240px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${triggerCls} ${className}`}
          aria-label="Organizations"
        >
          <Building2 className={`h-4 w-4 shrink-0 ${mutedIcon}`} />
          <span className="min-w-0 flex-1">
            <span className={`block text-[10px] font-medium uppercase tracking-wide ${mutedIcon}`}>
              Organizations
            </span>
            <span className="block truncate font-semibold leading-tight">{activeName}</span>
          </span>
          <ChevronDown className={`h-3.5 w-3.5 shrink-0 ${mutedIcon}`} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Your organizations</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.map((m) => (
          <DropdownMenuItem
            key={m.organizationId}
            onClick={() => !m.isActive && m.status !== "REJECTED" && switchTo(m.organizationId)}
            disabled={m.status === "REJECTED"}
            className="flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{m.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {m.status === "AWAITING_HR"
                  ? "Waiting for approval"
                  : m.status === "ACCEPTED"
                    ? "Member — open dashboard"
                    : m.status === "REJECTED"
                      ? "Declined"
                      : m.status}
              </p>
            </div>
            {m.isActive ? <Check className="h-4 w-4 shrink-0 text-emerald-500" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/organizations")}>
          Find another club
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
