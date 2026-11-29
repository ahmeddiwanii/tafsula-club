import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { prisma } from "../../../../../lib/db"
import type { NextRequest } from "next/server"

const ALLOWED = new Set(["ATTENDED", "NOT_ATTENDED", "EXCUSED", "PARTIAL"])

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAuthSession()

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const { id: eventId } = await params

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { createdById: true, organizationId: true, title: true, status: true },
    })

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, organizationId: true },
    })

    const isCreator = event.createdById === session.user.id
    const isHRInOrg = user?.role === "HR" && user?.organizationId === event.organizationId
    const isAdmin = user?.role === "SUPERADMIN"

    if (!isCreator && !isHRInOrg && !isAdmin) {
      return NextResponse.json(
        { error: "Only event creator or org HR can view attendees" },
        { status: 403 },
      )
    }

    const attendances = await prisma.eventAttendance.findMany({
      where: { eventId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: { select: { phone: true } },
          },
        },
      },
      orderBy: { checkInTime: "asc" },
    })

    const registrants = await prisma.eventRegistration.findMany({
      where: {
        eventId,
        status: { in: ["APPROVED", "REGISTERED"] },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: { select: { phone: true } },
          },
        },
      },
    })

    const byUser = new Map(attendances.map((a) => [a.userId, a]))

    const present = attendances
      .filter((a) => a.status === "ATTENDED" || a.status === "PARTIAL")
      .map((a) => ({
        userId: a.userId,
        name: a.user.name,
        email: a.user.email,
        phone: a.user.profile?.phone || null,
        status: a.status,
        checkInTime: a.checkInTime,
        checkInLat: a.checkInLat,
        checkInLng: a.checkInLng,
        pointsAwarded: a.pointsAwarded,
      }))

    const excused = attendances
      .filter((a) => a.status === "EXCUSED")
      .map((a) => ({
        userId: a.userId,
        name: a.user.name,
        email: a.user.email,
        phone: a.user.profile?.phone || null,
        status: "EXCUSED",
        checkInTime: a.checkInTime,
      }))

    const absent = registrants
      .filter((r) => {
        const row = byUser.get(r.userId)
        if (!row) return true
        return row.status === "NOT_ATTENDED"
      })
      .map((r) => {
        const row = byUser.get(r.userId)
        return {
          userId: r.userId,
          name: r.user.name,
          email: r.user.email,
          phone: r.phone || r.user.profile?.phone || null,
          registrationId: r.id,
          registeredAt: r.appliedAt,
          status: row?.status || "NOT_ATTENDED",
        }
      })

    return NextResponse.json({
      event: { id: eventId, title: event.title, status: event.status },
      attended: present,
      excused,
      notAttended: absent,
      // backward-compatible aliases
      present,
      absent,
      summary: {
        totalRegistered: registrants.length,
        totalAttended: present.length,
        totalExcused: excused.length,
        totalAbsent: absent.length,
        noShowRate:
          registrants.length > 0
            ? ((absent.length / registrants.length) * 100).toFixed(1)
            : "0",
      },
    })
  } catch (error) {
    console.error("Error fetching attendees:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAuthSession()

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const { userId, status } = await req.json()
    const { id: eventId } = await params

    if (!userId || !ALLOWED.has(status)) {
      return NextResponse.json(
        { error: "userId and a valid status are required" },
        { status: 400 },
      )
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { createdById: true, organizationId: true },
    })

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, organizationId: true },
    })

    const isCreator = event.createdById === session.user.id
    const isHRInOrg = user?.role === "HR" && user?.organizationId === event.organizationId
    const isAdmin = user?.role === "SUPERADMIN"

    if (!isCreator && !isHRInOrg && !isAdmin) {
      return NextResponse.json(
        { error: "Only event creator or org HR can mark attendance" },
        { status: 403 },
      )
    }

    const registration = await prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: { eventId, userId },
      },
    })

    if (!registration) {
      return NextResponse.json(
        { error: "User not registered for this event" },
        { status: 400 },
      )
    }

    const attendance = await prisma.eventAttendance.upsert({
      where: {
        eventId_userId: { eventId, userId },
      },
      update: {
        status,
        checkInTime: status === "ATTENDED" ? new Date() : undefined,
        scannerUserId: session.user.id,
      },
      create: {
        eventId,
        userId,
        status,
        checkInTime: status === "ATTENDED" ? new Date() : null,
        scannedAt: new Date(),
        scannerUserId: session.user.id,
      },
    })

    return NextResponse.json(attendance)
  } catch (error) {
    console.error("Error updating attendance:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
