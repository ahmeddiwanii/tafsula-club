"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import Image from "next/image"
import type { SceneId } from "@/lib/present/storyboard"
import { PRESENT_STILLS } from "@/lib/present/storyboard"
import { FilmPlate } from "../FilmPlate"

const TECH = [
  { name: "Next.js 15", why: "App Router for public film + role dashboards + API in one app" },
  { name: "TypeScript", why: "Typed Prisma models and route contracts" },
  { name: "Prisma + PostgreSQL", why: "Multi-tenant schema on Supabase/Neon" },
  { name: "NextAuth JWT", why: "Credentials auth with role & memberStatus claims" },
  { name: "Tailwind + Radix", why: "Accessible UI primitives · brand shells per role" },
  { name: "Gemini", why: "Ask Tafsula grounded on live catalog" },
  { name: "qrcode + geo", why: "Printable check-in · haversine geofence" },
  { name: "nodemailer", why: "Registration & invite mail (soft-fail if unset)" },
]

export function Act5Scene({ id }: { id: SceneId }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-in]"),
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" },
      )
      gsap.fromTo(
        el.querySelectorAll("[data-card]"),
        { opacity: 0, y: 20, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.06, ease: "power2.out", delay: 0.15 },
      )
      if (id === "close") {
        gsap.fromTo(
          "[data-close-line]",
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 1.05, stagger: 0.16, ease: "power3.out", delay: 0.2 },
        )
      }
    }, el)
    return () => ctx.revert()
  }, [id])

  if (id === "tech") {
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center bg-[#F7F3EA] px-6 py-12 text-[#161210] sm:px-12">
        <p data-in className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#1F5C57]">Stack</p>
        <h2 data-in className="mt-3 text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          Tools chosen for the house — not for the slide.
        </h2>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TECH.map((t) => (
            <div key={t.name} data-card className="rounded-2xl border border-[#161210]/1 bg-white p-5 shadow-sm">
              <p className="font-semibold">{t.name}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#161210]/55">{t.why}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (id === "challenges") {
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center bg-[#161210] px-6 py-12 text-[#F7F3EA] sm:px-12">
        <p data-in className="text-[11px] uppercase tracking-[0.4em] text-[#E07A6A]">Hard problems</p>
        <h2 data-in className="mt-3 max-w-3xl text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          What we had to get right
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              t: "Multi-tenant isolation",
              d: "Every club row keyed by organizationId. Middleware + API checks keep bureaus out of each other’s houses.",
            },
            {
              t: "Attendance that can’t be faked from home",
              d: "QR alone wasn’t enough — GPS + first-five geofence seeds the venue without pre-mapping coordinates.",
            },
            {
              t: "From folklore to a catalog",
              d: "Public discovery, event visibility models, registration formulaire, and Ask Tafsula on live data.",
            },
          ].map((c) => (
            <div key={c.t} data-card className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-lg font-semibold" style={{ fontFamily: "Fraunces, Georgia, serif" }}>{c.t}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (id === "future") {
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center bg-[#EFE6D6] px-6 py-12 text-[#161210] sm:px-12">
        <p data-in className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#9C1C28]">Horizon</p>
        <h2 data-in className="mt-3 text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          Honest limits. Clear next doors.
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div data-in className="rounded-2xl border border-[#161210]/1 bg-white/70 p-6">
            <p className="text-sm font-bold uppercase tracking-widest text-[#161210]/40">Limitations</p>
            <ul className="mt-4 space-y-3 text-sm text-[#161210]/70">
              <li>Manual smoke testing — no automated suite yet</li>
              <li>API auth not systematically security-audited (OWASP-style)</li>
              <li>Legacy DISC tables remain in the schema</li>
            </ul>
          </div>
          <div data-in className="rounded-2xl border border-[#161210]/1 bg-white/70 p-6">
            <p className="text-sm font-bold uppercase tracking-widest text-[#161210]/40">Future work</p>
            <ul className="mt-4 space-y-3 text-sm text-[#161210]/70">
              <li>Unit / API / E2E automation</li>
              <li>Tenant isolation security review</li>
              <li>Richer Ask Tafsula with signed-in context</li>
              <li>Analytics surface & safe DISC table purge</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={root} className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0c0a08] text-[#F7F3EA]">
      <FilmPlate src={PRESENT_STILLS.archDoor} dark={0.55} zoom={1.12} />
      <p data-close-line className="relative z-10 text-[11px] uppercase tracking-[0.45em] text-[#C9891A]">
        Closing
      </p>
      <h2
        data-close-line
        className="relative z-10 mt-6 max-w-4xl px-6 text-center text-4xl font-semibold leading-[1.1] sm:text-6xl md:text-7xl"
        style={{ fontFamily: "Fraunces, Georgia, serif" }}
      >
        A generation is already working.
        <br />
        <em className="text-[#E07A6A]">Give it a door.</em>
      </h2>
      <p data-close-line className="relative z-10 mt-8 text-sm text-[#F7F3EA]/45">
        Tafsula — club operating system for Tunisian youth
      </p>
      <div data-close-line className="relative z-10 mt-10">
        <Image src="/brand/logo-lockup.png" alt="Tafsula" width={180} height={48} className="h-10 w-auto opacity-90" />
      </div>
    </div>
  )
}
