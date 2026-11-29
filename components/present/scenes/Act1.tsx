"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import type { SceneId } from "@/lib/present/storyboard"
import { PRESENT_STILLS } from "@/lib/present/storyboard"
import { FilmPlate, Subtitle } from "../FilmPlate"

const CHATS = [
  { who: "Yasmine", text: "anyone know if they still recruit?", side: "left", delay: 0 },
  { who: "Mehdi", text: "ask in the other group 🤷", side: "right", delay: 0.25 },
  { who: "Amira", text: "link expired again…", side: "left", delay: 0.5 },
  { who: "Group #7", text: "event was yesterday lol", side: "right", delay: 0.75 },
  { who: "Unknown", text: "friend of a friend said there’s a club…", side: "left", delay: 1 },
]

export function Act1Scene({ id }: { id: SceneId }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-in]"),
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.14, ease: "power3.out" },
      )
      gsap.fromTo(
        el.querySelectorAll("[data-bubble]"),
        { opacity: 0, y: 40, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.14, ease: "back.out(1.4)", delay: 0.35 },
      )
      gsap.fromTo(
        el.querySelectorAll("[data-prop]"),
        { opacity: 0, rotate: -6, y: 30 },
        { opacity: 1, rotate: 0, y: 0, duration: 0.9, stagger: 0.15, ease: "power3.out", delay: 0.2 },
      )
      gsap.to(el.querySelectorAll("[data-pulse]"), {
        opacity: 0.35,
        duration: 1.4,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      })
    }, el)
    return () => ctx.revert()
  }, [id])

  if (id === "night") {
    return (
      <div ref={root} className="relative flex h-full w-full items-end justify-center overflow-hidden pb-28 sm:pb-32">
        <FilmPlate src={PRESENT_STILLS.cityDusk} dark={0.5} zoom={1.15} />
        <div className="absolute inset-x-0 top-0 z-10 flex justify-between px-6 pt-8 text-[10px] uppercase tracking-[0.35em] text-white/35">
          <span data-in>Scene 01</span>
          <span data-in>Tunis · night</span>
        </div>
        {/* Phone silhouette overlay */}
        <div data-prop className="absolute bottom-[38%] right-[8%] z-10 hidden w-36 rotate-6 sm:block md:right-[14%] md:w-44">
          <div className="overflow-hidden rounded-[1.8rem] border border-white/20 bg-[#161210]/90 shadow-[0_40px_100px_rgba(0,0,0,0.65)]">
            <img src={PRESENT_STILLS.phoneGlow} alt="" className="h-56 w-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#161210] via-transparent to-transparent" />
          </div>
          <span data-pulse className="absolute -left-2 top-10 h-3 w-3 rounded-full bg-[#25D366]" />
        </div>
        <Subtitle
          kicker="A Tuesday that could change nothing"
          title={
            <>
              She is hunting a door
              <br />
              <em className="text-[#E07A6A]">in a city of rumors.</em>
            </>
          }
          line="Clubs exist. Events happen. She only hears about them after they end."
        />
      </div>
    )
  }

  if (id === "rumor") {
    return (
      <div ref={root} className="relative flex h-full w-full overflow-hidden">
        <FilmPlate src={PRESENT_STILLS.phoneGlow} dark={0.62} zoom={1.08} />
        <div className="relative z-10 grid h-full w-full gap-6 px-6 pb-28 pt-20 sm:px-10 lg:grid-cols-2 lg:items-center lg:pb-24">
          <Subtitle
            align="left"
            kicker="Ten chats. Zero calendar."
            title={
              <>
                Opportunity arrives as{" "}
                <em className="text-[#E07A6A]">a friend of a friend</em>.
              </>
            }
            line="Expired links. Folklore. Screens that never become a night."
          />
          <div className="mx-auto w-full max-w-md rounded-[1.8rem] border border-white/15 bg-[#0e0c0a]/90 p-4 shadow-2xl backdrop-blur-md">
            <div className="mb-3 flex items-center gap-3 border-b border-white/10 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]/20 text-xs font-bold text-[#25D366]">
                W
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Campus Chaos</p>
                <p className="text-[10px] text-white/40">online · always</p>
              </div>
            </div>
            <div className="max-h-[42vh] space-y-2.5 overflow-hidden">
              {CHATS.map((c) => (
                <div
                  key={c.text}
                  data-bubble
                  className={`flex ${c.side === "right" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      c.side === "right"
                        ? "rounded-br-md bg-[#1F5C57]/90 text-white"
                        : "rounded-bl-md bg-white/10 text-white/90"
                    }`}
                  >
                    <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider opacity-50">{c.who}</p>
                    {c.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (id === "bureau-chaos") {
    return (
      <div ref={root} className="relative flex h-full w-full overflow-hidden">
        <FilmPlate src={PRESENT_STILLS.paperDesk} dark={0.45} zoom={1.1} />
        <div className="relative z-10 grid h-full w-full gap-6 px-6 py-20 sm:px-12 lg:grid-cols-2 lg:items-center">
          <Subtitle
            align="left"
            kicker="Cut · Bureau office"
            title={
              <>
                Same problem.
                <br />
                Other side of the desk.
              </>
            }
            line="Membership in a spreadsheet nobody trusts. Forms that never become a member. Paper attendance that disappears by Monday."
          />
          <div className="relative h-[320px] sm:h-[380px]">
            <div data-prop className="absolute left-0 top-4 w-[78%] -rotate-6 overflow-hidden rounded-xl border border-[#161210]/20 bg-white shadow-2xl">
              <img src={PRESENT_STILLS.cafeWork} alt="" className="h-28 w-full object-cover" />
              <div className="space-y-2 p-4">
                <div className="flex gap-2">
                  {["Name", "Phone", "Paid?", "Status"].map((h) => (
                    <span key={h} className="rounded bg-[#161210]/8 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#161210]/60">
                      {h}
                    </span>
                  ))}
                </div>
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2">
                    <div className="h-2.5 rounded bg-[#161210]/10" />
                    <div className="h-2.5 rounded bg-[#1F5C57]/30" />
                    <div className="h-2.5 rounded bg-[#C9891A]/25" />
                    <div className="h-2.5 rounded bg-[#9C1C28]/20" />
                  </div>
                ))}
                <p className="pt-1 text-[10px] font-semibold tracking-widest text-[#161210]/35">MEMBERS_FINAL_v7.xlsx</p>
              </div>
            </div>
            <div data-prop className="absolute bottom-2 right-0 w-[72%] rotate-3 rounded-xl border border-[#161210]/15 bg-[#F7F3EA] p-5 shadow-xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9C1C28]">Signup sheet</p>
              <div className="mt-3 space-y-2">
                <div className="h-8 rounded-lg border border-dashed border-[#161210]/25" />
                <div className="h-8 rounded-lg border border-dashed border-[#161210]/25" />
                <div className="h-8 rounded-lg bg-[#9C1C28]/15" />
              </div>
              <p className="mt-3 text-[10px] text-[#161210]/40">Printed · lost · reprinted</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // threshold
  return (
    <div ref={root} className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <FilmPlate src={PRESENT_STILLS.archDoor} dark={0.58} zoom={1.18} />
      <div className="absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_70%,rgba(201,137,26,0.25),transparent_55%)]" />
      <div className="relative z-10 flex flex-col items-center px-6 pb-16 text-center">
        <div data-prop className="mb-8 h-1 w-16 rounded-full bg-[#C9891A]" />
        <Subtitle
          kicker="The threshold"
          title={
            <>
              What if opportunity
              <br />
              had an <em className="text-[#E07A6A]">address</em>?
            </>
          }
          line="A house for the club. A door for the youth. Proof for the work."
        />
      </div>
    </div>
  )
}
