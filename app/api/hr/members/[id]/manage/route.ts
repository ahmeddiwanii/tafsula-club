import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"

import { UserRole } from "@/lib/auth"
import { updateMemberCredits } from "@/lib/credits"
import { prisma } from "@/lib/db"
import { rejectMembership } from "@/lib/membership"

function parseAnswers(json: unknown): Record<string, unknown> {
  if (json && typeof json === "object" && !Array.isArray(json)) {
    return { ...(json as Record<string, unknown>) }
  }
  return {}
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    if (
      !session?.user ||
      (session.user.role !== UserRole.HR && session.user.role !== UserRole.SUPERADMIN)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const organizationId = session.user.organizationId
    if (!organizationId) {
      return NextResponse.json({ error: "No organization" }, { status: 400 })
    }

    const { id } = await context.params
    const body = await req.json()

    const member = await prisma.user.findFirst({
      where: {
        id,
        organizationId,
        role: { in: ["MEMBER", "REGULAR_USER"] },
      },
    })

    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 })
    }

    const membership = await prisma.organizationMembership.findUnique({
      where: { userId_organizationId: { userId: id, organizationId } },
    })

    if (body.action === "remove") {
      if (membership) {
        await rejectMembership(id, organizationId)
      } else {
        await prisma.user.update({
          where: { id },
          data: { organizationId: null, memberStatus: "REJECTED", updatedAt: new Date() },
        })
      }
      return NextResponse.json({ success: true })
    }

    if (body.action === "freeze" || body.action === "unfreeze") {
      const answers = parseAnswers(membership?.answersJson)
      if (body.action === "freeze") {
        answers.frozen = true
        answers.frozenAt = new Date().toISOString()
      } else {
        delete answers.frozen
        delete answers.frozenAt
      }

      if (membership) {
        await prisma.organizationMembership.update({
          where: { userId_organizationId: { userId: id, organizationId } },
          data: { answersJson: answers, updatedAt: new Date() },
        })
      }

      return NextResponse.json({ success: true, frozen: body.action === "freeze" })
    }

    if (body.action === "add_points") {
      const amount = Number(body.amount)
      if (!Number.isFinite(amount) || amount <= 0 || amount > 10000) {
        return NextResponse.json({ error: "Enter a valid point amount" }, { status: 400 })
      }
      const reason = String(body.reason || "Points added by bureau").slice(0, 200)
      await updateMemberCredits(id, organizationId, amount, reason)
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 })
  } catch (error) {
    console.error("[HR_MEMBER_MANAGE]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    if (
      !session?.user ||
      (session.user.role !== UserRole.HR && session.user.role !== UserRole.SUPERADMIN)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const organizationId = session.user.organizationId
    if (!organizationId) {
      return NextResponse.json({ error: "No organization" }, { status: 400 })
    }

    const { id } = await context.params
    const membership = await prisma.organizationMembership.findUnique({
      where: { userId_organizationId: { userId: id, organizationId } },
      select: { answersJson: true },
    })
    const answers = parseAnswers(membership?.answersJson)
    return NextResponse.json({ frozen: Boolean(answers.frozen) })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}