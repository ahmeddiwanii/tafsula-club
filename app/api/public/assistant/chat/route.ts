import { NextResponse } from "next/server"
import { z } from "zod"
import { runAssistantChat } from "@/lib/assistant/chat"

export const runtime = "nodejs"

const BodySchema = z.object({
  message: z.string().min(1).max(2000),
  locale: z.enum(["en", "fr", "ar"]).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      })
    )
    .max(12)
    .optional(),
})

const buckets = new Map<string, { count: number; resetAt: number }>()

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60_000
  const max = 20
  const row = buckets.get(ip)
  if (!row || now > row.resetAt) {
    buckets.set(ip, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (row.count >= max) return false
  row.count += 1
  return true
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local"
    if (!rateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many questions. Wait a moment and try again." },
        { status: 429 }
      )
    }

    const json = await req.json()
    const parsed = BodySchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    const result = await runAssistantChat(parsed.data)
    return NextResponse.json(result)
  } catch (error) {
    console.error("[assistant/chat]", error)
    const message =
      error instanceof Error ? error.message : "Assistant unavailable"
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
