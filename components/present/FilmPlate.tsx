"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

/** Full-bleed cinematic still with Ken Burns + vignette. */
export function FilmPlate({
  src,
  alt = "",
  dark = 0.55,
  zoom = 1.12,
  children,
  className = "",
}: {
  src: string
  alt?: string
  dark?: number
  zoom?: number
  children?: React.ReactNode
  className?: string
}) {
  const img = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const el = img.current
    if (!el) return
    const tween = gsap.fromTo(
      el,
      { scale: 1, xPercent: -2 },
      { scale: zoom, xPercent: 2, duration: 14, ease: "none" },
    )
    return () => {
      tween.kill()
    }
  }, [src, zoom])

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <img
        ref={img}
        src={src}
        alt={alt}
        className="h-full w-full object-cover will-change-transform"
        draggable={false}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(12,10,8,${dark * 0.85}) 0%, rgba(12,10,8,${dark * 0.35}) 40%, rgba(12,10,8,${Math.min(0.92, dark + 0.25)}) 100%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
      {children}
    </div>
  )
}

export function Subtitle({
  kicker,
  title,
  line,
  align = "center",
}: {
  kicker?: string
  title: React.ReactNode
  line?: string
  align?: "center" | "left"
}) {
  return (
    <div
      className={`relative z-10 max-w-4xl px-6 ${align === "center" ? "mx-auto text-center" : "text-left"}`}
    >
      {kicker && (
        <p data-in className="text-[11px] font-semibold uppercase tracking-[0.42em] text-[#C9891A]">
          {kicker}
        </p>
      )}
      <h2
        data-in
        className="mt-4 text-3xl font-semibold leading-[1.1] text-[#F7F3EA] sm:text-5xl md:text-6xl"
        style={{ fontFamily: "Fraunces, Georgia, serif" }}
      >
        {title}
      </h2>
      {line && (
        <p data-in className="mt-5 text-base text-[#F7F3EA]/65 sm:text-lg">
          {line}
        </p>
      )}
    </div>
  )
}
