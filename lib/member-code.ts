import { randomBytes } from "crypto"
import { prisma } from "@/lib/db"

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

/** Short private ID, e.g. TAF-K7M2QX9P — only the owner should see/share it. */
export function generateMemberCode() {
  const bytes = randomBytes(8)
  let body = ""
  for (let i = 0; i < 8; i++) {
    body += ALPHABET[bytes[i] % ALPHABET.length]
  }
  return `TAF-${body}`
}

export function normalizeMemberCode(raw: string) {
  return raw.trim().toUpperCase().replace(/\s+/g, "")
}

/** Ensure the user has a memberCode; create one if missing. */
export async function ensureMemberCode(userId: string): Promise<string> {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { memberCode: true },
  })
  if (existing?.memberCode) return existing.memberCode

  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateMemberCode()
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { memberCode: code, updatedAt: new Date() },
        select: { memberCode: true },
      })
      if (updated.memberCode) return updated.memberCode
    } catch {
      // unique collision — retry
    }
  }

  throw new Error("Could not create member code")
}

export async function findUserByMemberCode(raw: string) {
  const code = normalizeMemberCode(raw)
  if (!code || code.length < 6) return null
  return prisma.user.findFirst({
    where: { memberCode: code },
    select: { id: true, name: true, email: true, memberCode: true },
  })
}
