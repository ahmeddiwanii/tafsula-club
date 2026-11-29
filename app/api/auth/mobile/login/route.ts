import { compare } from "bcryptjs"
import { encode } from "next-auth/jwt"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getMemberStatus } from "@/lib/member-status-db"
import { rateLimit } from "@/lib/rate-limit"

export async function POST(req: Request) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    return NextResponse.json({ error: "Auth is not configured." }, { status: 500 })
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  if (!rateLimit(`mobile-login:${ip}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 })
  }

  let body: { email?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const email = String(body.email || "").trim().toLowerCase()
  const password = String(body.password || "")
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
  }

  const valid = await compare(password, user.password)
  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
  }

  const memberStatus = await getMemberStatus(user.id)
  const maxAge = 30 * 24 * 60 * 60
  const token = await encode({
    secret,
    maxAge,
    token: {
      id: user.id,
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organizationId: user.organizationId,
      avatarId: user.avatarId ?? 1,
      memberStatus,
    },
  })

  return NextResponse.json({
    token,
    expiresIn: maxAge,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organizationId: user.organizationId,
      avatarId: user.avatarId ?? 1,
      memberStatus,
    },
  })
}
