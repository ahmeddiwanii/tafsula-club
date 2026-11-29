"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import Image from "next/image"
import type { SceneId } from "@/lib/present/storyboard"
import { PRESENT_SHOTS } from "@/lib/present/storyboard"

export function Act4Scene({ id }: { id: SceneId }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-in]"),
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: "power3.out" },
      )
      gsap.fromTo(
        el.querySelectorAll("[data-card]"),
        { opacity: 0, y: 28, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.1, ease: "back.out(1.25)", delay: 0.15 },
      )
      gsap.fromTo(
        el.querySelectorAll("[data-flow]"),
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.7, stagger: 0.12, ease: "power2.out", delay: 0.35 },
      )
      gsap.fromTo(
        el.querySelectorAll("[data-node]"),
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.55, stagger: 0.08, ease: "back.out(1.6)", delay: 0.2 },
      )
      const paths = el.querySelectorAll("[data-path]")
      paths.forEach((p) => {
        const path = p as SVGPathElement
        const len = path.getTotalLength?.() || 400
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
        gsap.to(path, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", delay: 0.35 })
      })
    }, el)
    return () => ctx.revert()
  }, [id])

  if (id === "architecture") {
    const layers = [
      { title: "Presentation", items: ["Next.js App Router", "Public pages", "Role dashboards"], tone: "#C9891A" },
      { title: "API edge", items: ["Route handlers", "NextAuth session", "middleware.ts"], tone: "#E07A6A" },
      { title: "Domain lib", items: ["membership · credits", "points · geo · email", "assistant / Gemini"], tone: "#1F5C57" },
      { title: "Data", items: ["Prisma 6", "PostgreSQL", "organizationId tenancy"], tone: "#243056" },
    ]
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center bg-[#0c0a08] px-6 py-14 text-[#F7F3EA] sm:px-12">
        <p data-in className="text-[11px] uppercase tracking-[0.4em] text-[#C9891A]">Architecture</p>
        <h2 data-in className="mt-3 max-w-3xl text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          Modular monolith — one deploy, clear floors
        </h2>
        <p data-in className="mt-3 max-w-2xl text-sm text-white/50">
          Browser talks to App Router. Business rules live in <code className="text-[#9fd4cf]">app/api/**</code> +{" "}
          <code className="text-[#9fd4cf]">lib/</code>. Every club row hangs off <code className="text-[#9fd4cf]">organizationId</code>.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {layers.map((layer, i) => (
            <div key={layer.title} data-card className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[0.3em] text-white/35">L{i}</span>
                <span className="h-2 w-2 rounded-full" style={{ background: layer.tone, boxShadow: `0 0 16px ${layer.tone}` }} />
              </div>
              <p className="text-lg font-semibold" style={{ color: layer.tone }}>{layer.title}</p>
              <ul className="mt-4 space-y-2">
                {layer.items.map((item) => (
                  <li key={item} className="rounded-lg bg-black/25 px-3 py-2 text-xs text-white/70">{item}</li>
                ))}
              </ul>
              {i < layers.length - 1 && (
                <div data-flow className="pointer-events-none absolute -right-2 top-1/2 z-10 hidden h-0.5 w-4 bg-gradient-to-r from-white/50 to-transparent md:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (id === "schema") {
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center overflow-hidden bg-[#F7F3EA] px-4 py-12 text-[#161210] sm:px-10">
        <div className="mx-auto w-full max-w-5xl">
          <p data-in className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#1F5C57]">Data model</p>
          <h2 data-in className="mt-2 text-3xl font-semibold sm:text-4xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
            The house key is <em className="text-[#9C1C28]">organizationId</em>
          </h2>
          <div className="mt-8 overflow-hidden rounded-[1.5rem] border-[2.5px] border-[#161210] bg-[#161210] p-4 shadow-[8px_10px_0_0_#9C1C28] sm:p-6">
            <svg viewBox="0 0 900 420" className="h-[min(48vh,400px)] w-full">
              <defs>
                <linearGradient id="gLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#C9891A" />
                  <stop offset="100%" stopColor="#1F5C57" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2.5" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* org hub */}
              <rect data-node x="355" y="28" width="190" height="64" rx="16" fill="#9C1C28" filter="url(#glow)" />
              <text x="450" y="58" textAnchor="middle" fill="#F7F3EA" fontSize="15" fontWeight="700">Organization</text>
              <text x="450" y="76" textAnchor="middle" fill="#F7F3EA" fontSize="10" opacity="0.75">tenant / club house</text>

              {/* paths from org */}
              <path data-path d="M450 92 V130" stroke="url(#gLine)" strokeWidth="2.5" fill="none" />
              <path data-path d="M200 130 H700" stroke="url(#gLine)" strokeWidth="2" fill="none" opacity="0.7" />
              <path data-path d="M200 130 V170" stroke="#C9891A" strokeWidth="2" fill="none" />
              <path data-path d="M450 130 V170" stroke="#E07A6A" strokeWidth="2" fill="none" />
              <path data-path d="M700 130 V170" stroke="#1F5C57" strokeWidth="2" fill="none" />

              {/* mid row */}
              {[
                { x: 110, label: "User", sub: "role · status", c: "#C9891A" },
                { x: 360, label: "Event", sub: "visibility · QR", c: "#E07A6A" },
                { x: 610, label: "Team", sub: "tasks · leads", c: "#1F5C57" },
              ].map((n) => (
                <g key={n.label} data-node>
                  <rect x={n.x} y="170" width="180" height="58" rx="14" fill="#1a1814" stroke={n.c} strokeWidth="2" />
                  <text x={n.x + 90} y="198" textAnchor="middle" fill="#F7F3EA" fontSize="14" fontWeight="700">{n.label}</text>
                  <text x={n.x + 90} y="214" textAnchor="middle" fill="#F7F3EA" fontSize="10" opacity="0.55">{n.sub}</text>
                </g>
              ))}

              {/* lower connectors */}
              <path data-path d="M200 228 V268" stroke="#C9891A" strokeWidth="2" fill="none" />
              <path data-path d="M450 228 V268" stroke="#E07A6A" strokeWidth="2" fill="none" />
              <path data-path d="M320 268 H580" stroke="#E07A6A" strokeWidth="1.5" fill="none" opacity="0.6" />
              <path data-path d="M320 268 V300" stroke="#C9891A" strokeWidth="2" fill="none" />
              <path data-path d="M450 268 V300" stroke="#E07A6A" strokeWidth="2" fill="none" />
              <path data-path d="M580 268 V300" stroke="#7ec4be" strokeWidth="2" fill="none" />
              <path data-path d="M700 228 V300" stroke="#1F5C57" strokeWidth="2" fill="none" />

              {[
                { x: 230, label: "Registration", sub: "phone · status", c: "#C9891A" },
                { x: 385, label: "Attendance", sub: "GPS · EXCUSED", c: "#E07A6A" },
                { x: 540, label: "QRCode", sub: "scans · deep link", c: "#7ec4be" },
                { x: 695, label: "Contact", sub: "PRIVATE/ORG/MEMBERS", c: "#1F5C57" },
              ].map((n) => (
                <g key={n.label} data-node>
                  <rect x={n.x - 75} y="300" width="150" height="54" rx="12" fill="#12100e" stroke={n.c} strokeWidth="1.5" />
                  <text x={n.x} y="324" textAnchor="middle" fill="#F7F3EA" fontSize="12" fontWeight="700">{n.label}</text>
                  <text x={n.x} y="340" textAnchor="middle" fill="#F7F3EA" fontSize="9" opacity="0.5">{n.sub}</text>
                </g>
              ))}

              <path data-path d="M200 228 V380" stroke="#C9891A" strokeWidth="1.5" fill="none" opacity="0.5" />
              <g data-node>
                <rect x="120" y="372" width="160" height="36" rx="10" fill="#243056" />
                <text x="200" y="395" textAnchor="middle" fill="#F7F3EA" fontSize="11" fontWeight="600">memberCredit / points</text>
              </g>
            </svg>
          </div>
          <p data-in className="mt-4 text-center text-sm text-[#161210]/55">
            Prisma schema · relationships animated on enter · real product entities only
          </p>
        </div>
      </div>
    )
  }

  if (id === "security") {
    const pillars = [
      {
        t: "Authentication",
        c: "#C9891A",
        items: ["NextAuth credentials provider", "bcryptjs password hashes", "JWT sessions (no cookie-blind trust on APIs)"],
      },
      {
        t: "Authorization",
        c: "#9C1C28",
        items: [
          "middleware.ts: path × role × memberStatus",
          "HR / MEMBER / SUPERADMIN route fences",
          "AWAITING_HR forced to waiting room",
        ],
      },
      {
        t: "Tenancy",
        c: "#1F5C57",
        items: [
          "organizationId on club-owned rows",
          "API checks creator / HR-in-org / admin",
          "Active org context on the user",
        ],
      },
      {
        t: "Integrity extras",
        c: "#243056",
        items: [
          "Event visibility gates on register",
          "GPS geofence on QR check-in",
          "Soft-fail email · no secret leakage in UI",
        ],
      },
    ]
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center bg-[#101018] px-6 py-14 text-[#F7F3EA] sm:px-12">
        <p data-in className="text-[11px] uppercase tracking-[0.4em] text-[#E07A6A]">Security model</p>
        <h2 data-in className="mt-3 max-w-3xl text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          Who you are. Where you may walk. Which house you belong to.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {pillars.map((p) => (
            <div key={p.t} data-card className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="mb-3 h-1 w-12 rounded-full" style={{ background: p.c }} />
              <p className="text-lg font-semibold" style={{ color: p.c }}>{p.t}</p>
              <ul className="mt-4 space-y-2.5">
                {p.items.map((item) => (
                  <li key={item} className="text-xs leading-relaxed text-white/60">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (id === "dataflow") {
    const steps = [
      { n: "1", t: "Scan", d: "QR deep-link → /check-in" },
      { n: "2", t: "Locate", d: "navigator.geolocation (exact)" },
      { n: "3", t: "Verify", d: "Haversine vs first-5 fence" },
      { n: "4", t: "Attend", d: "eventAttendance upsert" },
      { n: "5", t: "Reward", d: "points → memberCredit" },
    ]
    return (
      <div ref={root} className="flex h-full w-full flex-col justify-center bg-[#0c0a08] px-6 py-14 text-[#F7F3EA] sm:px-12">
        <p data-in className="text-[11px] uppercase tracking-[0.4em] text-[#7ec4be]">Live data flow</p>
        <h2 data-in className="mt-3 text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          QR → GPS → geofence → attendance → points
        </h2>
        <div className="mt-12 flex flex-col gap-4 md:flex-row md:items-stretch">
          {steps.map((s, i) => (
            <div key={s.n} className="relative flex flex-1 flex-col">
              <div data-card className="flex-1 rounded-2xl border border-white/10 bg-gradient-to-br from-[#1F5C57]/25 to-transparent p-5">
                <p className="text-3xl font-semibold text-[#C9891A]" style={{ fontFamily: "Fraunces, Georgia, serif" }}>{s.n}</p>
                <p className="mt-2 text-xl font-semibold">{s.t}</p>
                <p className="mt-2 text-xs text-white/50">{s.d}</p>
              </div>
              {i < steps.length - 1 && (
                <div data-flow className="my-1 hidden h-0.5 w-full bg-gradient-to-r from-[#C9891A] to-[#1F5C57] md:absolute md:-right-2 md:top-1/2 md:my-0 md:h-0.5 md:w-4" />
              )}
            </div>
          ))}
        </div>
        <p data-in className="mt-8 max-w-3xl text-sm text-white/45">
          First five GPS check-ins seed the venue. Later scanners outside the radius get declined: “You are not at the event.”
        </p>
      </div>
    )
  }

  if (id === "checkin") {
    return (
      <div ref={root} className="grid h-full w-full gap-8 overflow-hidden bg-[#EFE6D6] px-6 py-14 text-[#161210] lg:grid-cols-2 lg:items-center lg:px-12">
        <div>
          <p data-in className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#9C1C28]">Attendance</p>
          <h2 data-in className="mt-3 text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
            After Done — present, absent, excused.
          </h2>
          <ul data-in className="mt-6 space-y-3 text-sm text-[#161210]/70">
            <li>HR prints a QR poster: event name + “Scan to verify you’re here”</li>
            <li>Check-in writes exact lat/lng on attendance</li>
            <li>Manual mark: Present · Absent · Excused</li>
            <li>Send email opens Gmail BCC with all registrants</li>
          </ul>
        </div>
        <div data-card className="mx-auto w-full max-w-sm rounded-[1.5rem] border-[2.5px] border-[#161210] bg-white p-8 text-center shadow-[8px_10px_0_0_#161210]">
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#161210]/4">Tafsula check-in</p>
          <p className="mt-3 text-2xl font-semibold" style={{ fontFamily: "Fraunces, Georgia, serif" }}>Open Night</p>
          <p className="mt-2 italic text-[#9C1C28]">Scan to verify you’re here</p>
          <div className="mx-auto mt-6 grid h-36 w-36 place-items-center rounded-xl border-2 border-dashed border-[#161210]/2 bg-[#F7F3EA]">
            <span className="text-xs font-bold tracking-widest text-[#161210]/35">QR</span>
          </div>
          <div className="mt-6 flex justify-center gap-2">
            {["Present", "Absent", "Excused"].map((s) => (
              <span key={s} className="rounded-full bg-[#161210]/8 px-3 py-1 text-[10px] font-semibold">{s}</span>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // assistant
  return (
    <div ref={root} className="grid h-full w-full gap-8 overflow-hidden bg-[#0f0e0c] px-6 py-14 text-[#F7F3EA] lg:grid-cols-2 lg:items-center lg:px-12">
      <div>
        <p data-in className="text-[11px] uppercase tracking-[0.4em] text-[#9fd4cf]">Ask Tafsula</p>
        <h2 data-in className="mt-3 text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          A guide on the square — live data, not a brochure.
        </h2>
        <p data-in className="mt-5 text-sm leading-relaxed text-white/55">
          Gemini via <code className="text-[#C9891A]">@google/genai</code>, grounded on the public catalog + product knowledge.
          Suggested actions deep-link to real routes like events and join flows.
        </p>
      </div>
      <div data-card className="relative aspect-[16/11] overflow-hidden rounded-[1.4rem] border border-white/10 shadow-2xl">
        <Image src={PRESENT_SHOTS.assistant} alt="Ask Tafsula" fill className="object-cover object-top" />
      </div>
    </div>
  )
}
