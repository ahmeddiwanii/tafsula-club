import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { upsertJoinRequest } from "@/lib/membership"
import { dispatchNotification } from "@/lib/notifications"
import { findUserByMemberCode, normalizeMemberCode } from "@/lib/member-code"

async function findInvite(token: string) {
  const orgId = token.includes("_") ? token.slice(0, token.indexOf("_")) : null
  if (!orgId) return null

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    select: { id: true, name: true, modulesJson: true },
  })
  if (!org) return null

  const links = (org.modulesJson as any)?.inviteLinks
  if (!Array.isArray(links)) return null
  const invite = links.find((l: any) => l?.token === token && l?.active !== false)
  if (!invite) return null
  return { org, invite }
}

async function bumpInviteUse(org: { id: string; modulesJson: unknown }, token: string) {
  const current =
    org.modulesJson && typeof org.modulesJson === "object" ? (org.modulesJson as Record<string, unknown>) : {}
  const links = Array.isArray(current.inviteLinks)
    ? (current.inviteLinks as any[]).map((l) => (l.token === token ? { ...l, uses: (l.uses || 0) + 1 } : l))
    : []
  await prisma.organization.update({
    where: { id: org.id },
    data: { modulesJson: { ...current, inviteLinks: links }, updatedAt: new Date() },
  })
}

async function notifyHrs(orgId: string, orgName: string, who: string) {
  const hrs = await prisma.user.findMany({
    where: { organizationId: orgId, role: "HR" },
    select: { id: true },
  })
  await Promise.all(
    hrs.map((hr) =>
      dispatchNotification({
        userId: hr.id,
        type: "MEMBER_JOINED",
        title: "Invite used — needs approval",
        message: `${who} asked to join ${orgName} with an invite link.`,
        actionUrl: "/dashboard/hr/members",
      }).catch(() => null),
    ),
  )
}

export async function GET(_req: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params
  const found = await findInvite(token)
  if (!found) return NextResponse.json({ error: "Invite link is invalid or expired" }, { status: 404 })

  return NextResponse.json({
    organizationId: found.org.id,
    organizationName: found.org.name,
    token,
  })
}

export async function POST(req: Request, context: { params: Promise<{ token: string }> }) {
  try {
    const session = await getAuthSession()
    const { token } = await context.params
    const found = await findInvite(token)
    if (!found) return NextResponse.json({ error: "Invite link is invalid or expired" }, { status: 404 })

    const { org, invite } = found
    const body = await req.json().catch(() => ({} as { memberCode?: string }))
    const memberCodeRaw = typeof body.memberCode === "string" ? body.memberCode : ""

    let userId: string | null = session?.user?.id ?? null
    let who = session?.user?.name || "Someone"
    let joinedViaCode = false

    // Already have an account: paste private member ID from profile
    if (memberCodeRaw.trim()) {
      const code = normalizeMemberCode(memberCodeRaw)
      const target = await findUserByMemberCode(code)
      if (!target) {
        return NextResponse.json(
          { error: "That private ID was not found. Check it in your profile." },
          { status: 404 },
        )
      }

      // If signed in as someone else, block using another person's code
      if (session?.user?.id && session.user.id !== target.id) {
        return NextResponse.json(
          { error: "This private ID belongs to another account. Sign out first, or use your own ID." },
          { status: 403 },
        )
      }

      userId = target.id
      who = target.name || "Someone"
      joinedViaCode = true
    }

    if (!userId) {
      return NextResponse.json(
        {
          error: "Sign in, or enter the private ID from your profile.",
          loginRequired: true,
        },
        { status: 401 },
      )
    }

    const existing = await prisma.organizationMembership.findUnique({
      where: {
        userId_organizationId: { userId, organizationId: org.id },
      },
    })
    if (existing?.status === "ACCEPTED") {
      return NextResponse.json(
        { error: "You are already a member of this club", alreadyMember: true },
        { status: 400 },
      )
    }

    await upsertJoinRequest({
      userId,
      organizationId: org.id,
      answersJson: {
        via: joinedViaCode ? "invite_link_member_code" : "invite_link",
        note: invite.note || null,
      },
      inviteToken: token,
      invitedById: invite.createdById || null,
    })

    await bumpInviteUse(org, token)
    await notifyHrs(org.id, org.name, who)

    const active = await prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true, memberStatus: true },
    })

    const switchedToWaiting =
      active?.organizationId === org.id && active.memberStatus === "AWAITING_HR"

    return NextResponse.json({
      success: true,
      alreadyHasOtherClub: !switchedToWaiting,
      redirectTo: switchedToWaiting
        ? "/dashboard/member/waiting"
        : session?.user?.id
          ? "/dashboard/member"
          : `/auth/login?callbackUrl=${encodeURIComponent("/dashboard/member")}&message=invite-sent`,
      message: switchedToWaiting
        ? "Request sent — waiting for club approval."
        : "Request sent. You stay in your current club until this one is approved. Use the club switcher after approval.",
    })
  } catch (error) {
    console.error("[invite accept]", error)
    return NextResponse.json({ error: "Could not accept invite" }, { status: 500 })
  }
}
