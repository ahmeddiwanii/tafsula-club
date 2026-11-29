"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import Image from "next/image"
import type { SceneId } from "@/lib/present/storyboard"
import { PRESENT_SHOTS } from "@/lib/present/storyboard"

type Shot = { src: string; title: string; blurb: string }

function DashboardShowcase({
  role,
  color,
  tagline,
  features,
  shots,
}: {
  role: string
  color: string
  tagline: string
  features: string[]
  shots: Shot[]
}) {
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-in]"),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" },
      )
    }, el)
    return () => ctx.revert()
  }, [role])

  useEffect(() => {
    const id = window.setInterval(() => setActive((a) => (a + 1) % shots.length), 4200)
    return () => clearInterval(id)
  }, [shots.length])

  return (
    <div ref={root} className="grid h-full w-full gap-6 overflow-hidden px-6 py-14 sm:px-10 lg:grid-cols-[0.95fr_1.15fr] lg:items-center">
      <div>
        <p data-in className="text-[11px] font-semibold uppercase tracking-[0.35em]" style={{ color }}>
          Dashboard · {role}
        </p>
        <h2 data-in className="mt-3 text-3xl font-semibold leading-tight text-[#F7F3EA] sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          {tagline}
        </h2>
        <ul data-in className="mt-6 space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-3 text-sm text-white/65">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
              {f}
            </li>
          ))}
        </ul>
        <div data-in className="mt-8 flex flex-wrap gap-2">
          {shots.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wide transition ${
                i === active ? "text-[#161210]" : "border border-white/15 text-white/55 hover:text-white"
              }`}
              style={i === active ? { background: color } : undefined}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>
      <div data-in className="relative">
        <div className="overflow-hidden rounded-[1.4rem] border border-white/15 bg-[#0c0a08] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#9C1C28]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#C9891A]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#1F5C57]/80" />
            <span className="ml-3 text-[10px] uppercase tracking-widest text-white/35">{shots[active].title}</span>
          </div>
          <div className="relative aspect-[16/10]">
            <Image
              key={shots[active].src}
              src={shots[active].src}
              alt={shots[active].title}
              fill
              className="object-cover object-top"
            />
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-white/45">{shots[active].blurb}</p>
      </div>
    </div>
  )
}

export function Act3Scene({ id }: { id: SceneId }) {
  if (id === "dash-youth") {
    return (
      <div className="h-full w-full bg-[#12100e]">
        <DashboardShowcase
          role="Youth / visitor"
          color="#C9891A"
          tagline="Find the square. Walk into a night."
          features={[
            "Browse public clubs & events without folklore",
            "Sign in / register · event formulaire (phone + note)",
            "Request to join a club via recruitment form",
            "Ask Tafsula on the landing for live answers",
          ]}
          shots={[
            { src: PRESENT_SHOTS.landing, title: "Landing", blurb: "Brand door · Find your door CTA" },
            { src: PRESENT_SHOTS.events, title: "Events", blurb: "Public event discovery" },
            { src: PRESENT_SHOTS.login, title: "Auth", blurb: "Credentials login (NextAuth JWT)" },
            { src: PRESENT_SHOTS.assistant, title: "Assistant", blurb: "Gemini grounded on catalog" },
          ]}
        />
      </div>
    )
  }

  if (id === "dash-hr") {
    return (
      <div className="h-full w-full bg-[#0f1210]">
        <DashboardShowcase
          role="Bureau / HR"
          color="#9C1C28"
          tagline="Keep the club door open — from one desk."
          features={[
            "Members: accept, decline, pause, points",
            "Recruitment form builder · invite link · points formula",
            "Events lifecycle · QR print · attendance",
            "Teams & tasks · networking contacts (ORG / MEMBERS / PRIVATE)",
          ]}
          shots={[
            { src: PRESENT_SHOTS.hrHome, title: "Home", blurb: "Bureau overview" },
            { src: PRESENT_SHOTS.hrMembers, title: "Members", blurb: "Membership decisions" },
            { src: PRESENT_SHOTS.hrRecruitment, title: "Recruit", blurb: "Form · share · points" },
            { src: PRESENT_SHOTS.hrEvents, title: "Events", blurb: "Lifecycle & ops" },
            { src: PRESENT_SHOTS.hrTeams, title: "Teams", blurb: "Squads & tasks" },
            { src: PRESENT_SHOTS.hrContacts, title: "Contacts", blurb: "Visibility controls" },
          ]}
        />
      </div>
    )
  }

  if (id === "dash-member") {
    return (
      <div className="h-full w-full bg-[#10140f]">
        <DashboardShowcase
          role="Member"
          color="#1F5C57"
          tagline="Do the work. Leave proof behind."
          features={[
            "Assigned tasks · submit for bureau review",
            "Org events · teams · ideas · news feed",
            "Points / credits ledger on the member space",
            "Private contacts + MEMBERS-shared networking book",
          ]}
          shots={[
            { src: PRESENT_SHOTS.memberHome, title: "Home", blurb: "Tasks, invites, points" },
            { src: PRESENT_SHOTS.memberTasks, title: "Tasks", blurb: "Submission & status" },
            { src: PRESENT_SHOTS.memberContacts, title: "Contacts", blurb: "Private + shared" },
          ]}
        />
      </div>
    )
  }

  // dash-admin
  return (
    <div className="h-full w-full bg-[#0e1018]">
      <DashboardShowcase
        role="Platform admin"
        color="#7ec4be"
        tagline="Watch the square. Approve new houses."
        features={[
          "Platform KPIs across all clubs",
          "Approve / reject club-creation requests",
          "Users & clubs listing · role assignment",
          "Cross-organization event visibility",
        ]}
        shots={[
          { src: PRESENT_SHOTS.adminHome, title: "Overview", blurb: "Platform pulse" },
          { src: PRESENT_SHOTS.adminJoins, title: "Club requests", blurb: "New organization gate" },
        ]}
      />
    </div>
  )
}
