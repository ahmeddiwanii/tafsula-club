import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  try {
    const session = await getAuthSession()
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // Get organization info
    let organization = null
    if (session.user.organizationId) {
      organization = await prisma.organization.findUnique({
        where: { id: session.user.organizationId },
        select: { id: true, name: true }
      })
    }

    const credits = session.user.organizationId
      ? await prisma.memberCredit.findUnique({
          where: {
            userId_organizationId: {
              userId: session.user.id,
              organizationId: session.user.organizationId,
            },
          },
          select: { totalCredits: true },
        })
      : null

    return NextResponse.json({
      organization,
      totalCredits: credits?.totalCredits ?? 0,
    })
  } catch (error) {
    return NextResponse.json({ error: "Profile telemetry lost" }, { status: 500 })
  }
}
