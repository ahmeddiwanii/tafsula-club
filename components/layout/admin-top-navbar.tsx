"use client"

import { useSession, signOut } from "next-auth/react"
import { UserAvatar } from "../user-avatar"
import { Menu as MenuIcon, LogOut, ChevronDown } from "lucide-react"
import { LogoWordmark } from "@/components/brand/logo"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface AdminTopNavProps {
  onMenuAction: () => void
}

export function AdminTopNav({ onMenuAction }: AdminTopNavProps) {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-30 w-full border-b border-jasmine/10 bg-[#0a0c10]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:h-16 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onMenuAction}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-jasmine/10 bg-jasmine/[0.03] text-jasmine/70 md:hidden"
            type="button"
            aria-label="Open menu"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 md:hidden">
            <LogoWordmark href={null} compact className="h-8" />
            <span className="truncate text-xs font-semibold text-jasmine/60">Platform admin</span>
          </div>

          <div className="hidden md:block">
            <p className="mb-0.5 text-xs text-jasmine/40">Tafsula platform</p>
            <p className="text-sm font-semibold text-jasmine">Admin overview</p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-jasmine/10 bg-jasmine/[0.03] py-1.5 pl-1.5 pr-2.5 text-jasmine/80"
            >
              <UserAvatar
                avatarId={(session?.user as { avatarId?: number } | undefined)?.avatarId}
                name={session?.user?.name}
                size="sm"
              />
              <span className="hidden max-w-[120px] truncate text-sm font-medium sm:inline">
                {session?.user?.name}
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/auth/login" })}
              className="flex items-center gap-2 text-rose-600"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}