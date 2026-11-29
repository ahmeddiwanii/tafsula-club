"use client"

import { AnimatePresence, motion } from "framer-motion"
import { SCENES } from "@/lib/present/storyboard"
import { usePresentation } from "./usePresentation"
import { Slides } from "./scenes/Slides"

export function PresentationShell() {
  const { index, scene, total, ready, next, prev, go, start, progress } = usePresentation()

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#F7F3EA] font-[Figtree,system-ui,sans-serif] text-[#161210] select-none">
      {!ready ? (
        <button
          type="button"
          onClick={start}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#161210] text-[#F7F3EA]"
        >
          <p className="text-xs uppercase tracking-[0.4em] text-[#C9891A]">Tafsula · project presentation</p>
          <h1
            className="mt-6 max-w-2xl px-6 text-center text-4xl font-semibold sm:text-5xl"
            style={{ fontFamily: "Fraunces, Georgia, serif" }}
          >
            Click to start
          </h1>
          <p className="mt-6 text-sm text-white/45">← → navigate · F fullscreen · 1–4 jump sections</p>
          <span className="mt-10 rounded-full bg-[#9C1C28] px-8 py-3 text-xs font-semibold uppercase tracking-widest">
            Start
          </span>
        </button>
      ) : (
        <>
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              className="absolute inset-0"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              <Slides id={scene.id} />
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between p-4 sm:px-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#161210]/45">
              {scene.actLabel} · {scene.label}
            </p>
            <button
              type="button"
              onClick={() => {
                if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.()
                else void document.exitFullscreen?.()
              }}
              className="pointer-events-auto rounded-full border border-[#161210]/15 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#161210]/70"
            >
              Fullscreen
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-40 bg-gradient-to-t from-[#F7F3EA] via-[#F7F3EA]/95 to-transparent p-4 sm:px-6 sm:pb-5">
            <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-[#161210]/1">
              <div
                className="h-full rounded-full bg-[#9C1C28] transition-[width] duration-400"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={prev}
                disabled={index === 0}
                className="rounded-full border border-[#161210]/15 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest disabled:opacity-30"
              >
                Back
              </button>
              <div className="hidden flex-1 items-center justify-center gap-1.5 sm:flex">
                {SCENES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.label}
                    onClick={() => go(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === index ? "w-6 bg-[#9C1C28]" : "w-2 bg-[#161210]/2"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs tabular-nums text-[#161210]/45">
                {index + 1} / {total}
              </p>
              <button
                type="button"
                onClick={next}
                disabled={index >= total - 1}
                className="rounded-full bg-[#9C1C28] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>

          <button type="button" aria-label="Previous" onClick={prev} className="absolute inset-y-16 left-0 z-30 w-[12%]" />
          <button type="button" aria-label="Next" onClick={next} className="absolute inset-y-16 right-0 z-30 w-[12%]" />
        </>
      )}
    </div>
  )
}
