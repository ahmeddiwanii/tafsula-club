"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react"
import { useLocale } from "@/lib/i18n/locale-context"

type Msg = { role: "user" | "assistant"; content: string }
type Action = { label: string; href: string }

const SUGGESTIONS: Record<string, string[]> = {
  en: [
    "What events are coming up?",
    "How do I join a club?",
    "How do I create an organization account?",
    "How do I register for an event?",
  ],
  fr: [
    "Quels événements arrivent bientôt ?",
    "Comment rejoindre un club ?",
    "Comment créer un compte organisation ?",
    "Comment s’inscrire à un événement ?",
  ],
  ar: [
    "ما هي الفعاليات القادمة؟",
    "كيف أنضم إلى نادٍ؟",
    "كيف أنشئ حساب منظمة؟",
    "كيف أسجّل في فعالية؟",
  ],
}

const UI = {
  en: {
    title: "Tafsula Assistant",
    subtitle: "Ask about events, clubs, times, joining…",
    placeholder: "Ask anything about Tafsula…",
    empty: "I use live clubs & events data. Ask me anything practical.",
    error: "Something went wrong. Try again.",
    open: "Ask Tafsula",
  },
  fr: {
    title: "Assistant Tafsula",
    subtitle: "Événements, clubs, horaires, inscription…",
    placeholder: "Pose ta question…",
    empty: "Je m’appuie sur les clubs et événements en direct.",
    error: "Une erreur est survenue. Réessaie.",
    open: "Demander à Tafsula",
  },
  ar: {
    title: "مساعد تافسولا",
    subtitle: "فعاليات، نوادي، مواعيد، انضمام…",
    placeholder: "اسأل أي شيء عن تافسولا…",
    empty: "أعتمد على بيانات النوادي والفعاليات المباشرة.",
    error: "حدث خطأ. حاول مرة أخرى.",
    open: "اسأل تافسولا",
  },
} as const

export function HomeChatbot() {
  const { locale } = useLocale()
  const copy = UI[locale] || UI.en
  const tips = SUGGESTIONS[locale] || SUGGESTIONS.en

  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [actions, setActions] = useState<Action[]>([])
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" })
      setTimeout(() => inputRef.current?.focus(), 180)
    }
  }, [open, messages, busy])

  const send = async (text: string) => {
    const message = text.trim()
    if (!message || busy) return
    setError(null)
    setInput("")
    const nextHistory = [...messages, { role: "user" as const, content: message }]
    setMessages(nextHistory)
    setBusy(true)
    try {
      const res = await fetch("/api/public/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          locale,
          history: nextHistory.slice(-8),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || copy.error)
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer as string },
      ])
      setActions((data.suggestedActions as Action[]) || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <motion.button
        type="button"
        aria-label={copy.open}
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2 rounded-full border border-soot/10 bg-[#E31C23] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(227,28,35,0.35)] hover:brightness-110 sm:bottom-8 sm:right-8"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        whileTap={{ scale: 0.97 }}
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">{copy.open}</span>
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[70] flex items-end justify-end p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
              aria-label="Close"
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={copy.title}
              className="relative flex h-[min(640px,86svh)] w-full max-w-md flex-col overflow-hidden rounded-[1.5rem] border border-soot/10 bg-jasmine text-soot shadow-[0_30px_80px_rgba(0,0,0,0.28)]"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              <header className="flex items-start justify-between gap-3 border-b border-soot/10 bg-[#0f1412] px-4 py-3 text-white">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#E31C23]" />
                    <h2
                      className="text-lg font-semibold tracking-tight"
                      style={{ fontFamily: "Fraunces, serif" }}
                    >
                      {copy.title}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-white/65">{copy.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
                  aria-label="Close chat"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.length === 0 ? (
                  <div className="rounded-2xl border border-soot/10 bg-white/60 p-4 text-sm text-soot/70">
                    <p>{copy.empty}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tips.map((tip) => (
                        <button
                          key={tip}
                          type="button"
                          onClick={() => void send(tip)}
                          className="rounded-full border border-soot/15 bg-white px-3 py-1.5 text-left text-xs text-soot hover:border-[#E31C23]/40 hover:text-[#E31C23]"
                        >
                          {tip}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {messages.map((m, i) => (
                  <div
                    key={`${m.role}-${i}`}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-[#E31C23] text-white"
                          : "border border-soot/10 bg-white text-soot"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}

                {busy ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-soot/10 bg-white px-3 py-1.5 text-xs text-soot/60">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Thinking…
                  </div>
                ) : null}

                {actions.length > 0 && !busy ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {actions.map((a) => (
                      <Link
                        key={a.href + a.label}
                        href={a.href}
                        className="rounded-full border border-soot/15 bg-white px-3 py-1.5 text-xs font-medium text-soot no-underline hover:border-[#E31C23]/35 hover:text-[#E31C23]"
                      >
                        {a.label}
                      </Link>
                    ))}
                  </div>
                ) : null}

                {error ? (
                  <p className="text-xs text-[#E31C23]">{error}</p>
                ) : null}
                <div ref={endRef} />
              </div>

              <form
                className="border-t border-soot/10 bg-white/70 p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  void send(input)
                }}
              >
                <div className="flex items-center gap-2 rounded-full border border-soot/15 bg-white px-2 py-1.5 shadow-sm">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={copy.placeholder}
                    className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-soot/40"
                    disabled={busy}
                    maxLength={2000}
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#E31C23] text-white disabled:opacity-40"
                    aria-label="Send"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
