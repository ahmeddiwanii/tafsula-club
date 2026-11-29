import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { randomBytes } from "crypto"

import { UserRole } from "../../../../lib/auth"
import { prisma } from "../../../../lib/db"
import { sendClubInviteLinkEmail } from "../../../../lib/email"
import { getAppUrl } from "@/lib/app-url"

/**
 * HR invites someone by email with a join link.
 * No account is created here — they sign in or sign up on the invite page.
 */
export async function POST(req: Request) {
  try {
    const session = await getAuthSession()
    if (!session || (session.user.role !== UserRole.SUPERADMIN && session.user.role !== UserRole.HR)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const body = await req.json().catch(() => ({} as { email?: string; name?: string; note?: string; organizationId?: string }))
    const email = String(body.email || "")
      .trim()
      .toLowerCase()

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 })
    }

    const orgId =
      session.user.role === UserRole.HR ? session.user.organizationId : body.organizationId

    if (!orgId) {
      return NextResponse.json({ error: "Organization is required" }, { status: 400 })
    }

    const org = await prisma.organization.findUnique({
      where: { id: orgId },
      select: { id: true, name: true, modulesJson: true },
    })
    if (!org) {
      return NextResponse.json({ error: "Club not found" }, { status: 404 })
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        memberships: {
          where: { organizationId: orgId, status: "ACCEPTED" },
          select: { id: true },
        },
      },
    })
    if (existing?.memberships?.length) {
      return NextResponse.json(
        { error: "This person is already a member of your club." },
        { status: 400 },
      )
    }

    const token = `${orgId}_${randomBytes(16).toString("hex")}`
    const inviteUrl = `${getAppUrl()}/invite/${token}`
    const current =
      org.modulesJson && typeof org.modulesJson === "object"
        ? (org.modulesJson as Record<string, unknown>)
        : {}
    const invites = Array.isArray(current.inviteLinks) ? [...(current.inviteLinks as any[])] : []
    invites.push({
      token,
      createdById: session.user.id,
      createdAt: new Date().toISOString(),
      note: body.note || null,
      invitedEmail: email,
      invitedName: body.name || null,
      uses: 0,
      active: true,
    })

    await prisma.organization.update({
      where: { id: orgId },
      data: {
        modulesJson: { ...current, inviteLinks: invites },
        updatedAt: new Date(),
      },
    })

    let emailSent = true
    try {
      await sendClubInviteLinkEmail({
        to: email,
        organizationName: org.name,
        inviteUrl,
        invitedByName: session.user.name,
      })
    } catch (emailErr) {
      emailSent = false
      console.error("[invite link email]", emailErr)
    }

    return NextResponse.json({
      success: true,
      emailSent,
      inviteUrl,
      organizationName: org.name,
      ...(emailSent
        ? {}
        : {
            warning:
              "Invite link created, but the email could not be sent. Copy the link and share it yourself.",
          }),
    })
  } catch (error) {
    console.error("Invitation error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
