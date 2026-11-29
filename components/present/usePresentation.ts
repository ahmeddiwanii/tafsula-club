"use client"

import { useCallback, useEffect, useState } from "react"
import { SCENES, type SceneId } from "@/lib/present/storyboard"

export function usePresentation() {
  const [index, setIndex] = useState(0)
  const [ready, setReady] = useState(false)

  const scene = SCENES[index]
  const total = SCENES.length

  const go = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(total - 1, next)))
    },
    [total],
  )

  const next = useCallback(() => go(index + 1), [go, index])
  const prev = useCallback(() => go(index - 1), [go, index])

  const jumpTo = useCallback(
    (id: SceneId) => {
      const i = SCENES.findIndex((s) => s.id === id)
      if (i >= 0) go(i)
    },
    [go],
  )

  const start = useCallback(() => setReady(true), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!ready) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
          e.preventDefault()
          start()
        }
        return
      }
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault()
        next()
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault()
        prev()
      } else if (e.key === "Home") {
        e.preventDefault()
        go(0)
      } else if (e.key === "End") {
        e.preventDefault()
        go(total - 1)
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault()
        if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.()
        else void document.exitFullscreen?.()
      } else if (e.key >= "1" && e.key <= "4") {
        const act = Number(e.key) as 1 | 2 | 3 | 4
        const i = SCENES.findIndex((s) => s.act === act)
        if (i >= 0) go(i)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [ready, next, prev, go, total, start])

  return {
    index,
    scene,
    total,
    ready,
    next,
    prev,
    go,
    jumpTo,
    start,
    progress: (index + 1) / total,
  }
}
