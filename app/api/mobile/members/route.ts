import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/request-auth"
import { prisma } from "@/lib/db"

export async function GET() {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (session.user.role !== "HR" && session.user.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }
  if (!session.user.organizationId && session.user.role === "HR") {
    return NextResponse.json([])
  }

  const members = await prisma.user.findMany({
    where:
      session.user.role === "SUPERADMIN"
        ? {}
        : { organizationId: session.user.organizationId || undefined },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      memberStatus: true,
    },
    orderBy: { name: "asc" },
    take: 80,
  })

  return NextResponse.json(members)
}
