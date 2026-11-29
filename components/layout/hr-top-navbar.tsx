"use client"

import React from "react"
import { useSession } from "next-auth/react"
import { UserAvatar } from "../user-avatar"
import { LogoWordmark } from "@/components/brand/logo"
import { Menu as MenuIcon, Search as SearchIcon } from "lucide-react"

interface HRTopNavProps {
  organizationName: string
  onMenuAction: () => void
}

export function HRTopNav({ organizationName, onMenuAction }: HRTopNavProps) {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-30 w-full border-b border-soot/10 bg-jasmine/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onMenuAction}
            className="rounded-xl border border-soot/10 bg-white/60 p-2 text-soot/70 transition hover:text-soot md:hidden"
            aria-label="Open menu"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 md:hidden">
            <LogoWordmark href={null} compact className="h-8" />
            <span className="truncate text-xs font-semibold text-soot/60">
              {organizationName.split(" ")[0]}
            </span>
          </div>

          <div className="group hidden items-center gap-3 rounded-full border border-soot/10 bg-white/70 px-4 py-1.5 transition focus-within:border-pomegranate/30 md:flex">
            <SearchIcon className="h-3.5 w-3.5 text-soot/30 transition-colors group-focus-within:text-pomegranate" />
            <input
              type="text"
              placeholder="Search…"
              className="w-48 border-none bg-transparent text-sm font-medium text-soot/70 outline-none placeholder:text-soot/30"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden flex-col items-end sm:flex">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-tile" />
              <span className="text-xs font-semibold text-soot/80">Online</span>
            </div>
            <span className="text-[11px] font-medium text-soot/40">Bureau workspace</span>
          </div>

          <div className="ml-1 flex items-center gap-3 border-l border-soot/10 pl-3">
            <div className="hidden text-right xs:block">
              <p className="text-sm font-semibold text-soot">{session?.user?.name}</p>
              <p className="text-xs text-tile">Bureau</p>
            </div>
            <div className="rounded-full p-0.5 ring-1 ring-pomegranate/25">
              <UserAvatar
                avatarId={(session?.user as { avatarId?: number } | undefined)?.avatarId}
                name={session?.user?.name}
                size="sm"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
