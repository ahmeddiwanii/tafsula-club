import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { activateMembership } from "@/lib/membership"

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { organizationId } = await req.json()
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId required" }, { status: 400 })
  }

  const membership = await prisma.organizationMembership.findUnique({
    where: {
      userId_organizationId: { userId: session.user.id, organizationId },
    },
  })

  if (!membership) {
    return NextResponse.json({ error: "You are not part of this club" }, { status: 404 })
  }

  if (membership.status === "REJECTED") {
    return NextResponse.json({ error: "This club declined your request" }, { status: 403 })
  }

  await activateMembership(session.user.id, organizationId)

  const refreshed = await prisma.organizationMembership.findUnique({
    where: {
      userId_organizationId: { userId: session.user.id, organizationId },
    },
  })

  let redirectTo = "/dashboard/member"
  if (refreshed?.status === "AWAITING_HR") {
    redirectTo = "/dashboard/member/waiting"
  } else if (refreshed?.role === "HR" || refreshed?.role === "SUPERADMIN") {
    redirectTo = "/dashboard/hr"
  } else if (refreshed?.status === "ACCEPTED") {
    redirectTo = "/dashboard/member"
  }

  return NextResponse.json({
    success: true,
    organizationId,
    status: refreshed?.status ?? membership.status,
    redirectTo,
  })
}
