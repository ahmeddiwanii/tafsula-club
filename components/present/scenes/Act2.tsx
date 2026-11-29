"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import Image from "next/image"
import type { SceneId } from "@/lib/present/storyboard"
import { PRESENT_SHOTS, PRESENT_STILLS } from "@/lib/present/storyboard"
import { FilmPlate } from "../FilmPlate"

const JOURNEY = [
  { n: "01", t: "Discover", d: "Public clubs & events on the square", color: "#C9891A" },
  { n: "02", t: "Join", d: "Recruitment form → AWAITING_HR", color: "#9C1C28" },
  { n: "03", t: "Belong", d: "Bureau accepts · door opens", color: "#1F5C57" },
  { n: "04", t: "Work", d: "Teams, tasks, nights, contacts", color: "#243056" },
  { n: "05", t: "Proof", d: "Attendance, points, profile", color: "#E07A6A" },
]

export function Act2Scene({ id }: { id: SceneId }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      if (id === "reveal") {
        const tl = gsap.timeline()
        tl.fromTo("[data-door-left]", { xPercent: 0 }, { xPercent: -105, duration: 1.5, ease: "power4.inOut" }, 0)
          .fromTo("[data-door-right]", { xPercent: 0 }, { xPercent: 105, duration: 1.5, ease: "power4.inOut" }, 0)
          .fromTo("[data-light]", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, 0.4)
          .fromTo(
            "[data-reveal-copy]",
            { opacity: 0, y: 48, filter: "blur(10px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.05, stagger: 0.12, ease: "power3.out" },
            0.9,
          )
          .fromTo("[data-mark]", { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.85, ease: "back.out(1.6)" }, 1.15)
      } else {
        gsap.fromTo(
          el.querySelectorAll("[data-in]"),
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, ease: "power3.out" },
        )
        gsap.fromTo(
          el.querySelectorAll("[data-step]"),
          { opacity: 0, y: 24, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: "back.out(1.3)", delay: 0.25 },
        )
      }
    }, el)
    return () => ctx.revert()
  }, [id])

  if (id === "reveal") {
    return (
      <div ref={root} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#161210] text-[#F7F3EA]">
        <div data-light className="pointer-events-none absolute inset-0 opacity-0">
          <FilmPlate src={PRESENT_STILLS.archDoor} dark={0.35} zoom={1.08} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(247,243,234,0.28),transparent_55%)]" />
        </div>

        <div className="relative z-20 flex flex-col items-center px-6 text-center">
          <div data-mark className="mb-8 opacity-0">
            <Image src="/brand/logo-lockup.png" alt="Tafsula" width={240} height={70} className="h-14 w-auto sm:h-16" />
          </div>
          <p data-reveal-copy className="text-[11px] uppercase tracking-[0.45em] text-[#C9891A] opacity-0">
            The door opens
          </p>
          <h1
            data-reveal-copy
            className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight opacity-0 sm:text-6xl md:text-7xl"
            style={{ fontFamily: "Fraunces, Georgia, serif" }}
          >
            Your next opportunity is a{" "}
            <em className="text-[#E07A6A]">door</em>,
            <br />
            not a rumor.
          </h1>
          <p data-reveal-copy className="mt-6 max-w-xl text-base text-[#F7F3EA]/65 opacity-0 sm:text-lg">
            Tafsula — club operating system for Tunisian youth organizations.
          </p>
        </div>

        <div data-door-left className="absolute inset-y-0 left-0 z-30 w-1/2 overflow-hidden bg-[#0a0908]">
          <img src={PRESENT_STILLS.nightMedina} alt="" className="h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-[#0a0908]/75" />
          <div className="absolute inset-y-0 right-0 w-px bg-[#F7F3EA]/20" />
          <div className="absolute right-8 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#C9891A] shadow-[0_0_24px_#C9891A]" />
        </div>
        <div data-door-right className="absolute inset-y-0 right-0 z-30 w-1/2 overflow-hidden bg-[#0a0908]">
          <img src={PRESENT_STILLS.cityDusk} alt="" className="h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-[#0a0908]/75" />
          <div className="absolute inset-y-0 left-0 w-px bg-[#F7F3EA]/20" />
        </div>
      </div>
    )
  }

  if (id === "vision") {
    return (
      <div ref={root} className="relative flex h-full w-full overflow-hidden bg-[#F7F3EA] text-[#161210]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_0%,rgba(31,92,87,0.14),transparent_45%)]" />
        <div className="relative z-10 grid h-full w-full gap-8 px-6 py-16 sm:px-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p data-in className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#1F5C57]">
              Concept
            </p>
            <h2
              data-in
              className="mt-4 text-3xl font-semibold leading-tight sm:text-5xl"
              style={{ fontFamily: "Fraunces, Georgia, serif" }}
            >
              One house. Many rooms. Doors that stay open.
            </h2>
            <p data-in className="mt-5 max-w-lg text-base leading-relaxed text-[#161210]/65">
              Youth discover clubs and events on a public square. The bureau runs membership, recruitment, teams,
              tasks, events, and points in one place — instead of chats, sheets, and posters.
            </p>
            <div data-in className="mt-8 flex flex-wrap gap-3">
              {["Public square", "Club house", "Bureau desk", "Member proof"].map((r) => (
                <span
                  key={r}
                  className="rounded-full border border-[#161210]/12 bg-white px-4 py-2 text-xs font-semibold shadow-sm"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
          <div data-in className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border-[2.5px] border-[#161210] shadow-[10px_12px_0_0_#161210]">
            <Image src={PRESENT_SHOTS.landing} alt="Landing" fill className="object-cover object-top" />
          </div>
        </div>
      </div>
    )
  }

  // journey
  return (
    <div ref={root} className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#161210] px-6 py-16 text-[#F7F3EA] sm:px-12">
      <div className="absolute inset-0 opacity-30">
        <FilmPlate src={PRESENT_STILLS.archDoor} dark={0.7} zoom={1.05} />
      </div>
      <div className="relative z-10">
        <p data-in className="text-[11px] uppercase tracking-[0.4em] text-[#C9891A]">User journey</p>
        <h2 data-in className="mt-3 max-w-3xl text-3xl font-semibold sm:text-5xl" style={{ fontFamily: "Fraunces, Georgia, serif" }}>
          From rumor → belonging → proof
        </h2>
        <div className="mt-12 grid gap-3 sm:grid-cols-5">
          {JOURNEY.map((step, i) => (
            <div key={step.n} data-step className="relative rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-sm">
              <div className="mb-3 h-1 w-10 rounded-full" style={{ background: step.color }} />
              <p className="text-[11px] font-bold tracking-[0.3em]" style={{ color: step.color }}>{step.n}</p>
              <p className="mt-2 text-xl font-semibold" style={{ fontFamily: "Fraunces, Georgia, serif" }}>{step.t}</p>
              <p className="mt-2 text-xs leading-relaxed text-white/50">{step.d}</p>
              {i < JOURNEY.length - 1 && (
                <div className="pointer-events-none absolute -right-2 top-1/2 hidden h-px w-4 bg-gradient-to-r from-white/40 to-transparent sm:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
