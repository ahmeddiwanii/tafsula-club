import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/request-auth"
import { prisma } from "@/lib/db"

export async function GET() {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id, role, organizationId } = session.user
  const now = new Date()

  if (role === "HR" && organizationId) {
    const [memberCount, upcoming, tasks] = await Promise.all([
      prisma.user.count({ where: { organizationId, role: "MEMBER" } }),
      prisma.event.findMany({
        where: { organizationId, startAt: { gte: now } },
        orderBy: { startAt: "asc" },
        take: 8,
        select: {
          id: true,
          title: true,
          startAt: true,
          location: true,
          venue: true,
          _count: { select: { registrations: true } },
        },
      }),
      prisma.teamTask.count({
        where: { team: { organizationId } },
      }),
    ])
    return NextResponse.json({
      role,
      organizationId,
      stats: { members: memberCount, upcomingEvents: upcoming.length, tasks },
      events: upcoming,
    })
  }

  const [events, assignments, teams] = await Promise.all([
    prisma.event.findMany({
      where: {
        organizationId: organizationId || undefined,
        startAt: { gte: now },
      },
      orderBy: { startAt: "asc" },
      take: 8,
      select: {
        id: true,
        title: true,
        startAt: true,
        location: true,
        venue: true,
        format: true,
      },
    }),
    prisma.teamTaskAssignment.findMany({
      where: { userId: id },
      take: 12,
      orderBy: { createdAt: "desc" },
      include: {
        task: {
          select: {
            id: true,
            title: true,
            description: true,
            priority: true,
            dueDate: true,
            team: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.team.findMany({
      where: { members: { some: { userId: id } } },
      take: 12,
      select: { id: true, name: true, purpose: true },
    }),
  ])

  return NextResponse.json({
    role,
    organizationId,
    events,
    tasks: assignments.map((row) => ({
      id: row.id,
      status: row.acceptanceStatus,
      task: row.task,
    })),
    teams,
  })
}
