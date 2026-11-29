import { GoogleGenAI } from "@google/genai"

export async function generateAssistantReply(input: {
  system: string
  user: string
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured")
  }
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite"
  const client = new GoogleGenAI({ apiKey })
  const response = await client.models.generateContent({
    model,
    contents: `${input.system}\n\n---\n\n${input.user}`,
    config: {
      temperature: 0.35,
    },
  })
  const text = response.text?.trim()
  if (!text) throw new Error("Empty Gemini response")
  return text
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim())
}
