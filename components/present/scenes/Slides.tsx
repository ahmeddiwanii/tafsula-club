"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import Image from "next/image"
import type { SceneId } from "@/lib/present/storyboard"
import { PRESENT_SHOTS, TECH_LOGOS } from "@/lib/present/storyboard"

function useEnter(dep: string) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-in]"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power2.out" },
      )
    }, el)
    return () => ctx.revert()
  }, [dep])
  return root
}

function SlideShell({
  title,
  subtitle,
  children,
  dark = false,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  dark?: boolean
}) {
  return (
    <div
      className={`flex h-full w-full flex-col px-8 py-16 sm:px-14 sm:py-18 ${
        dark ? "bg-[#161210] text-[#F7F3EA]" : "bg-[#F7F3EA] text-[#161210]"
      }`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
        <h1
          data-in
          className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl"
          style={{ fontFamily: "Fraunces, Georgia, serif" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p data-in className={`mt-3 max-w-3xl text-base sm:text-lg ${dark ? "text-white/60" : "text-[#161210]/60"}`}>
            {subtitle}
          </p>
        )}
        <div className="mt-8 flex-1">{children}</div>
      </div>
    </div>
  )
}

function FeatureList({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item}
          data-in
          className={`flex gap-3 text-sm sm:text-base leading-relaxed ${dark ? "text-white/75" : "text-[#161210]/75"}`}
        >
          <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dark ? "bg-[#C9891A]" : "bg-[#9C1C28]"}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function ShotCarousel({
  shots,
}: {
  shots: { src: string; label: string }[]
}) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setI((x) => (x + 1) % shots.length), 4500)
    return () => clearInterval(t)
  }, [shots.length])

  return (
    <div data-in className="flex h-full flex-col">
      <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#161210]/15 bg-white shadow-lg min-h-[240px]">
        <Image key={shots[i].src} src={shots[i].src} alt={shots[i].label} fill className="object-cover object-top" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {shots.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setI(idx)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              idx === i ? "bg-[#9C1C28] text-white" : "bg-[#161210]/8 text-[#161210]/60"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Slides({ id }: { id: SceneId }) {
  const root = useEnter(id)

  if (id === "problem") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="The problem"
          subtitle="Youth clubs in Tunisia still run on scattered tools. That creates friction for members and for the bureau."
        >
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                h: "For youth",
                items: [
                  "Club and event information is spread across WhatsApp groups and social posts",
                  "Links expire; people miss events they would have joined",
                  "No single place to discover clubs and register",
                ],
              },
              {
                h: "For club bureaus",
                items: [
                  "Member lists live in spreadsheets that go out of date",
                  "Recruitment forms are disconnected from any member database",
                  "Attendance is often paper-based; tasks and points are hard to track",
                ],
              },
            ].map((col) => (
              <div
                key={col.h}
                data-in
                className="rounded-2xl border border-[#161210]/12 bg-white p-6 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-[#9C1C28]">{col.h}</h2>
                <div className="mt-4">
                  <FeatureList items={col.items} />
                </div>
              </div>
            ))}
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "solution") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          dark
          title="The solution — Tafsula"
          subtitle="A web platform where youth find clubs and events, and club bureaus manage membership, teams, tasks, events, and points in one place."
        >
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
            <FeatureList
              dark
              items={[
                "Public site: browse clubs and events, register, request to join",
                "Bureau (HR) dashboard: members, recruitment, teams, events, contacts, points",
                "Member dashboard: tasks, events, teams, contacts, points",
                "Platform admin: approve new clubs and oversee the platform",
                "Extras: QR check-in with GPS, Ask Tafsula (Gemini) on the landing page",
              ]}
            />
            <div data-in className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
              <Image src={PRESENT_SHOTS.landing} alt="Tafsula landing" fill className="object-cover object-top" />
            </div>
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "dash-public") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="Dashboard — Public & youth"
          subtitle="What a visitor or registered user (without a club role) can do."
        >
          <div className="grid h-full gap-8 lg:grid-cols-2">
            <FeatureList
              items={[
                "Landing page with club discovery CTAs",
                "Browse public events and club pages",
                "Create an account and sign in (NextAuth)",
                "Register for an event (form with phone number)",
                "Request to join a club via recruitment form",
                "Ask Tafsula assistant for help on events and joining",
              ]}
            />
            <ShotCarousel
              shots={[
                { src: PRESENT_SHOTS.landing, label: "Landing" },
                { src: PRESENT_SHOTS.events, label: "Events" },
                { src: PRESENT_SHOTS.login, label: "Login" },
                { src: PRESENT_SHOTS.assistant, label: "Assistant" },
              ]}
            />
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "dash-hr") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="Dashboard — Bureau (HR)"
          subtitle="Day-to-day operations for the club leadership."
        >
          <div className="grid h-full gap-8 lg:grid-cols-2">
            <FeatureList
              items={[
                "Home overview of club activity",
                "Members: accept, decline, pause, add points",
                "Recruitment: form builder, invite link, points formula",
                "Teams and task assignment / review",
                "Events: create, manage, QR check-in, attendance",
                "Networking contacts with visibility (private / org / members)",
                "Email registrants (opens Gmail with BCC list)",
              ]}
            />
            <ShotCarousel
              shots={[
                { src: PRESENT_SHOTS.hrHome, label: "Home" },
                { src: PRESENT_SHOTS.hrMembers, label: "Members" },
                { src: PRESENT_SHOTS.hrRecruitment, label: "Recruitment" },
                { src: PRESENT_SHOTS.hrEvents, label: "Events" },
                { src: PRESENT_SHOTS.hrTeams, label: "Teams" },
                { src: PRESENT_SHOTS.hrContacts, label: "Contacts" },
              ]}
            />
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "dash-member") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="Dashboard — Member"
          subtitle="What an accepted club member sees and does."
        >
          <div className="grid h-full gap-8 lg:grid-cols-2">
            <FeatureList
              items={[
                "Home: assigned tasks, invites, points summary",
                "Submit task work for bureau review",
                "View org events and participate",
                "Teams and club news / ideas",
                "Personal contacts + contacts the bureau shared with members",
              ]}
            />
            <ShotCarousel
              shots={[
                { src: PRESENT_SHOTS.memberHome, label: "Home" },
                { src: PRESENT_SHOTS.memberTasks, label: "Tasks" },
                { src: PRESENT_SHOTS.memberContacts, label: "Contacts" },
              ]}
            />
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "dash-admin") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="Dashboard — Platform admin"
          subtitle="Cross-organization oversight for the whole Tafsula platform."
        >
          <div className="grid h-full gap-8 lg:grid-cols-2">
            <FeatureList
              items={[
                "Platform overview (clubs, users, events)",
                "Approve or reject new club creation requests",
                "Browse clubs and users",
                "Assign roles where needed",
              ]}
            />
            <ShotCarousel
              shots={[
                { src: PRESENT_SHOTS.adminHome, label: "Overview" },
                { src: PRESENT_SHOTS.adminJoins, label: "Club requests" },
              ]}
            />
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "tech") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="Technologies used"
          subtitle="Main stack behind Tafsula — each item maps to a real dependency in the project."
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {TECH_LOGOS.map((t) => (
              <div
                key={t.name}
                data-in
                className="flex flex-col items-center rounded-2xl border border-[#161210]/1 bg-white p-5 text-center shadow-sm"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F7F3EA]">
                  <img src={t.logo} alt={t.name} className="h-9 w-9 object-contain" />
                </div>
                <p className="mt-3 text-sm font-semibold">{t.name}</p>
                <p className="mt-1 text-[11px] leading-snug text-[#161210]/55">{t.why}</p>
              </div>
            ))}
          </div>
        </SlideShell>
      </div>
    )
  }

  if (id === "future") {
    return (
      <div ref={root} className="h-full">
        <SlideShell
          title="Future upgrades"
          subtitle="Planned improvements after the current release."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {[
              "Automated tests (unit, API, and end-to-end)",
              "Deeper security audit of multi-tenant API access",
              "Richer Ask Tafsula with signed-in user context",
              "Analytics dashboard for club activity",
              "Clean up legacy database tables no longer used in the UI",
              "More event tools (exports, reminders, richer attendance reports)",
            ].map((item, i) => (
              <div
                key={item}
                data-in
                className="flex items-start gap-4 rounded-2xl border border-[#161210]/1 bg-white p-5 shadow-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#9C1C28] text-sm font-bold text-white">
                  {i + 1}
                </span>
                <p className="text-sm sm:text-base text-[#161210]/80 pt-1">{item}</p>
              </div>
            ))}
          </div>
        </SlideShell>
      </div>
    )
  }

  // thanks
  return (
    <div ref={root} className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#161210] text-[#F7F3EA]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(156,28,40,0.25),transparent_55%)]" />
      <p data-in className="relative z-10 text-xs uppercase tracking-[0.4em] text-[#C9891A]">
        Tafsula
      </p>
      <h1
        data-in
        className="relative z-10 mt-6 max-w-3xl px-6 text-center text-4xl font-semibold sm:text-6xl md:text-7xl"
        style={{ fontFamily: "Fraunces, Georgia, serif" }}
      >
        Thank you for your attention
      </h1>
      <p data-in className="relative z-10 mt-6 text-base text-white/50">
        Questions are welcome.
      </p>
      <div data-in className="relative z-10 mt-10">
        <Image src="/brand/logo-lockup.png" alt="Tafsula" width={160} height={44} className="h-10 w-auto opacity-90" />
      </div>
    </div>
  )
}
