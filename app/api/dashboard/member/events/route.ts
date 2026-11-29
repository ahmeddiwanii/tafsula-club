import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

/**
 * Events a member can discover for their active club (+ public ones).
 * Prefer the member's organization; don't hide club events just because
 * seed data marked them COMPLETED when the date passed.
 */
export async function GET() {
  try {
    const session = await getAuthSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const organizationId = session.user.organizationId
    if (!organizationId) {
      return NextResponse.json({ events: [] })
    }

    const now = new Date()
    const recentPast = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 14) // 14 days

    const events = await prisma.event.findMany({
      where: {
        organizationId,
        status: { not: "CANCELLED" },
        OR: [
          { visibility: { in: ["PUBLIC", "ORG_ONLY", "MEMBERS_ONLY"] } },
        ],
        startAt: { gte: recentPast },
      },
      select: {
        id: true,
        title: true,
        startAt: true,
        location: true,
        type: true,
        status: true,
        visibility: true,
        registrations: {
          where: { userId: session.user.id },
          select: { id: true },
        },
      },
      orderBy: { startAt: "asc" },
      take: 12,
    })

    // Prefer upcoming first; if none, still return recent club events
    const upcoming = events.filter((e) => e.startAt >= now)
    const list = upcoming.length > 0 ? upcoming : events

    return NextResponse.json({
      events: list.map((e) => ({
        id: e.id,
        title: e.title,
        startAt: e.startAt,
        location: e.location,
        type: e.type,
        status: e.status,
        isRegistered: e.registrations.length > 0,
      })),
    })
  } catch (error) {
    console.error("[member/events]", error)
    return NextResponse.json({ error: "Could not load events" }, { status: 500 })
  }
}
