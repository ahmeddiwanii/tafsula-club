import {
  formatGroundingForPrompt,
  getAssistantGrounding,
} from "./grounding"
import { generateAssistantReply, isGeminiConfigured } from "./gemini"
import type { Locale } from "@/lib/brand"

export type ChatMessage = { role: "user" | "assistant"; content: string }

export type AssistantChatResult = {
  answer: string
  suggestedActions: Array<{ label: string; href: string }>
  grounding: {
    fetchedAt: string
    eventCount: number
    organizationCount: number
  }
}

function extractActions(
  answer: string,
  locale: Locale
): Array<{ label: string; href: string }> {
  const actions: Array<{ label: string; href: string }> = []
  const seen = new Set<string>()
  const push = (label: string, href: string) => {
    if (seen.has(href)) return
    seen.add(href)
    actions.push({ label, href })
  }

  const pathRe = /\/(?:events|organizations|auth|about|contact)(?:\/[a-zA-Z0-9_-]+)*(?:\/join)?/g
  const matches = answer.match(pathRe) || []
  for (const href of matches.slice(0, 6)) {
    if (href.includes("/events/") && href !== "/events") {
      push(locale === "fr" ? "Voir l’événement" : locale === "ar" ? "عرض الفعالية" : "View event", href)
    } else if (href === "/organizations/join") {
      push(locale === "fr" ? "Créer un club" : "Create a club", href)
    } else if (href.endsWith("/join") && href.includes("/organizations/")) {
      push(locale === "fr" ? "Rejoindre le club" : locale === "ar" ? "الانضمام للنادي" : "Join this club", href)
    } else if (href.startsWith("/organizations/") && href !== "/organizations") {
      push(locale === "fr" ? "Voir le club" : locale === "ar" ? "عرض النادي" : "View club", href)
    } else if (href === "/events") {
      push(locale === "fr" ? "Tous les événements" : "Browse events", href)
    } else if (href === "/organizations") {
      push(locale === "fr" ? "Tous les clubs" : "Browse clubs", href)
    } else if (href.startsWith("/auth/register")) {
      push(locale === "fr" ? "Créer un compte" : "Create account", href)
    } else if (href.startsWith("/auth/login")) {
      push(locale === "fr" ? "Se connecter" : "Sign in", href)
    } else {
      push(href, href)
    }
  }

  if (actions.length === 0) {
    push(locale === "fr" ? "Événements" : "Events", "/events")
    push(locale === "fr" ? "Clubs" : "Clubs", "/organizations")
  }
  return actions.slice(0, 4)
}

export async function runAssistantChat(input: {
  message: string
  locale?: Locale
  history?: ChatMessage[]
}): Promise<AssistantChatResult> {
  if (!isGeminiConfigured()) {
    throw new Error("Assistant is not configured (missing GEMINI_API_KEY)")
  }

  const locale = input.locale || "en"
  const message = input.message.trim().slice(0, 2000)
  if (!message) throw new Error("Empty message")

  const grounding = await getAssistantGrounding(locale)
  const contextBlock = formatGroundingForPrompt(grounding)

  const history = (input.history || [])
    .slice(-8)
    .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`)
    .join("\n")

  const system = `You are Tafsula Assistant — the public help chatbot on the Tafsula home page.
You help visitors with: events (including a specific event’s time/place), organizations/clubs, how to participate/register, how to join a club, how to create an organization account on the platform, and general product questions.

STRICT RULES:
1. Use ONLY the LIVE CATALOG + PRODUCT RULES below. Never invent clubs, events, dates, prices, or locations.
2. If something is not in the catalog, say you could not find it and suggest /events or /organizations search.
3. Prefer concrete answers: name the event/club, give start time (and end if present), place, link path.
4. Times are ISO UTC in the catalog — present them clearly for humans (include date + time). Mention timezone uncertainty if needed (“as scheduled on the platform”).
5. For “how to join / create org / register” follow PRODUCT RULES exactly (login required, HR approval, superadmin approval for new clubs).
6. Keep answers short (about 80–160 words) unless listing several matches.
7. Reply in locale "${locale}".
8. Include relevant site paths like /events/[id] when recommending something from the catalog.
9. Never reveal API keys, internal IDs policy details beyond what’s public, or admin-only procedures.
10. If asked something unrelated to Tafsula clubs/events/platform, politely redirect.

${contextBlock}`

  const user = `${history ? `Conversation so far:\n${history}\n\n` : ""}Visitor question: ${message}`

  const answer = await generateAssistantReply({ system, user })
  return {
    answer,
    suggestedActions: extractActions(answer, locale),
    grounding: {
      fetchedAt: grounding.fetchedAt,
      eventCount: grounding.events.length,
      organizationCount: grounding.organizations.length,
    },
  }
}
