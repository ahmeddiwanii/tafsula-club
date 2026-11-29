import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/request-auth"
import { prisma } from "@/lib/db"
import { getMemberStatus } from "@/lib/member-status-db"

export async function GET() {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organizationId: true,
      avatarId: true,
      organization: { select: { id: true, name: true } },
    },
  })
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const memberStatus = await getMemberStatus(user.id)
  return NextResponse.json({
    user: {
      ...user,
      memberStatus,
    },
  })
}
