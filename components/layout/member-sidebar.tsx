"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  Home,
  MessageSquare,
  Users,
  UserCircle,
  Calendar,
  ClipboardList,
  Lightbulb,
  LogOut,
  X,
} from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { UserAvatar } from "../user-avatar"
import { LogoWordmark } from "@/components/brand/logo"

interface MemberSidebarProps {
  organizationName: string
  isOpen: boolean
  setIsOpenAction: (open: boolean) => void
}

const NAV = [
  { href: "/dashboard/member", icon: Home, label: "Home", exact: true },
  { href: "/dashboard/member/posts", icon: MessageSquare, label: "News" },
  { href: "/dashboard/member/events", icon: Calendar, label: "Events" },
  { href: "/dashboard/member/tasks", icon: ClipboardList, label: "Tasks" },
  { href: "/dashboard/member/proposals", icon: Lightbulb, label: "Ideas" },
  { href: "/dashboard/member/teams", icon: Users, label: "Teams" },
  { href: "/dashboard/member/contacts", icon: Users, label: "Contacts" },
  { href: "/dashboard/member/profile", icon: UserCircle, label: "Profile" },
]

export function MemberSidebar({ organizationName, isOpen, setIsOpenAction }: MemberSidebarProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [hasActiveTeams, setHasActiveTeams] = useState(false)

  const isActive = (href: string, exact?: boolean) => {
    if (exact || href === "/dashboard/member") {
      return pathname === "/dashboard/member" || pathname === "/dashboard/member/home"
    }
    return pathname === href || pathname.startsWith(href + "/")
  }

  useEffect(() => {
    fetch("/api/user/teams/status")
      .then((res) => res.json())
      .then((data) => setHasActiveTeams(Boolean(data.hasActiveTeams)))
      .catch(() => {})
  }, [pathname])

  const NavLink = ({
    href,
    icon: Icon,
    label,
    exact,
    showDot,
  }: {
    href: string
    icon: typeof Home
    label: string
    exact?: boolean
    showDot?: boolean
  }) => {
    const active = isActive(href, exact)
    return (
      <Link
        href={href}
        onClick={() => setIsOpenAction(false)}
        className={`group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          active ? "text-jasmine" : "text-jasmine/50 hover:bg-jasmine/[0.05] hover:text-jasmine/90"
        }`}
      >
        {active && (
          <motion.div
            layoutId="member-sidebar-active"
            className="absolute inset-0 rounded-xl border border-pomegranate/30 bg-pomegranate/15"
          />
        )}
        {active && (
          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-pomegranate" />
        )}
        <Icon
          className={`relative z-10 h-[18px] w-[18px] shrink-0 transition-colors ${
            active ? "text-pomegranate" : "group-hover:text-jasmine/80"
          }`}
        />
        <span className="relative z-10 flex-1 truncate">{label}</span>
        {showDot ? (
          <span className="relative z-10 ml-1 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tile opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-tile" />
          </span>
        ) : null}
      </Link>
    )
  }

  const sidebarContent = (
    <>
      <div className="border-b border-jasmine/10 px-4 py-7">
        <Link
          href="/dashboard/member"
          className="group flex flex-col gap-2"
          onClick={() => setIsOpenAction(false)}
        >
          <LogoWordmark href={null} compact className="h-9" />
          <div className="min-w-0 pl-0.5">
            <p className="truncate text-sm font-semibold text-jasmine/90 group-hover:text-jasmine">
              {organizationName || "Your club"}
            </p>
            <p className="mt-0.5 text-xs text-jasmine/40">Member space</p>
          </div>
        </Link>
      </div>

      <nav className="custom-scrollbar flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            exact={item.exact}
            showDot={item.href.includes("/teams") ? hasActiveTeams : false}
          />
        ))}
      </nav>

      <div className="space-y-3 border-t border-jasmine/10 bg-jasmine/[0.02] px-3 py-5">
        <div className="flex items-center gap-3 px-2">
          <div className="rounded-full p-0.5 ring-1 ring-pomegranate/30">
            <UserAvatar
              avatarId={(session?.user as { avatarId?: number } | undefined)?.avatarId}
              name={session?.user?.name}
              size="sm"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-jasmine/90">
              {session?.user?.name || "Member"}
            </p>
            <p className="truncate text-xs text-jasmine/35">{session?.user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="flex w-full items-center gap-3 rounded-xl border border-jasmine/10 px-3 py-2.5 text-sm text-jasmine/50 transition hover:border-pomegranate/30 hover:bg-pomegranate/10 hover:text-[#f0a0a8]"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside className="z-40 hidden bg-[#0a0b0f] shadow-2xl md:fixed md:left-0 md:top-0 md:flex md:h-screen md:w-64 md:flex-col md:border-r md:border-jasmine/10">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setIsOpenAction(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute left-0 top-0 flex h-screen w-72 flex-col border-r border-jasmine/10 bg-[#0a0b0f] pt-4 shadow-2xl"
            >
              <div className="absolute right-4 top-4 z-10">
                <button
                  type="button"
                  onClick={() => setIsOpenAction(false)}
                  className="rounded-xl border border-jasmine/10 bg-jasmine/[0.04] p-2 text-jasmine/50 hover:text-jasmine"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
