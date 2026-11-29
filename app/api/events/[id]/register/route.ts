import { getAuthSession } from "@/lib/request-auth"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { sendEventRegistrationEmail, sendEventRegistrationHrNotice } from "@/lib/email"
import { dispatchNotification } from "@/lib/notifications"

// POST - Register for an event
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: eventId } = await params
    const session = await getAuthSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Please login to register" }, { status: 401 })
    }

    // Get the event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: { select: { registrations: true } },
        organization: { select: { name: true } },
      },
    })

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, role: true, organizationId: true },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (event.visibility === "ORG_ONLY" || event.visibility === "MEMBERS_ONLY") {
      if (!user.organizationId || user.organizationId !== event.organizationId) {
        return NextResponse.json(
          {
            error:
              event.visibility === "MEMBERS_ONLY"
                ? "This event is for club members only. Join the club first, then register."
                : "This event is for club members. Request to join the organizing club to register.",
            joinOrgUrl: `/organizations/${event.organizationId}`,
          },
          { status: 403 }
        )
      }
    }

    if (event.visibility === "PRIVATE") {
      return NextResponse.json(
        {
          error: "This event is private. You can send a request to the organizers.",
          canRequestAccess: true,
        },
        { status: 403 }
      )
    }

    // Check if already registered
    const existing = await prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId: session.user.id } },
    })

    if (existing) {
      return NextResponse.json({ error: "Already registered for this event" }, { status: 400 })
    }

    // Check max participants
    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      return NextResponse.json({ error: "Event is full" }, { status: 400 })
    }

    // Check if event is cancelled
    if (event.status === "CANCELLED") {
      return NextResponse.json({ error: "Event has been cancelled" }, { status: 400 })
    }

    const body = await req.json().catch(() => ({}))
    const phone =
      typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : undefined
    const notes =
      typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : undefined
    const preferredTeamId =
      typeof body.preferredTeamId === "string" && body.preferredTeamId
        ? body.preferredTeamId
        : undefined

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required to register" },
        { status: 400 },
      )
    }

    // Keep profile phone in sync when provided
    await prisma.profile.upsert({
      where: { userId: session.user.id },
      update: { phone, updatedAt: new Date() },
      create: {
        userId: session.user.id,
        phone,
        updatedAt: new Date(),
      },
    })

    // Determine initial status
    const status = event.isApprovalRequired ? "REGISTERED" : "APPROVED"

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId,
        userId: session.user.id,
        status,
        phone,
        notes: notes || null,
        preferredTeamId: preferredTeamId || null,
      },
    })

    // If approval required, create approval request
    if (event.isApprovalRequired) {
      await prisma.eventApprovalRequest.create({
        data: {
          eventId,
          userId: session.user.id,
        },
      })
    }

    const appBase =
      process.env.NEXTAUTH_URL?.replace(/\/$/, "") ||
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      "http://localhost:3000"
    const eventUrl = `${appBase}/events/${eventId}`

    void sendEventRegistrationEmail({
      to: user.email,
      name: user.name,
      eventTitle: event.title,
      eventUrl,
      awaitingApproval: event.isApprovalRequired,
    }).catch((err) => console.error("[register] confirmation email:", err))

    const hrUsers = await prisma.user.findMany({
      where: { organizationId: event.organizationId, role: "HR" },
      select: { id: true, email: true },
    })

    for (const hr of hrUsers) {
      void sendEventRegistrationHrNotice({
        to: hr.email,
        registrantName: user.name || user.email,
        eventTitle: event.title,
        manageUrl: `${appBase}/dashboard/hr/events/${eventId}`,
      }).catch((err) => console.error("[register] HR email:", err))

      void dispatchNotification({
        userId: hr.id,
        type: "TEAM_JOINED",
        title: "New event registration",
        message: `${user.name || "Someone"} registered for ${event.title}.`,
        actionUrl: `/dashboard/hr/events/${eventId}`,
      }).catch((err) => console.error("[register] HR notification:", err))
    }

    return NextResponse.json({
      registration,
      message: event.isApprovalRequired
        ? "Registration submitted. Awaiting approval."
        : "Successfully registered for the event!",
    })
  } catch (error) {
    console.error("Error registering for event:", error)
    return NextResponse.json({ error: "Failed to register" }, { status: 500 })
  }
}

// DELETE - Cancel registration
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: eventId } = await params
    const session = await getAuthSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const registration = await prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId: session.user.id } },
    })

    if (!registration) {
      return NextResponse.json({ error: "Not registered for this event" }, { status: 404 })
    }

    await prisma.eventRegistration.delete({
      where: { id: registration.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error cancelling registration:", error)
    return NextResponse.json({ error: "Failed to cancel" }, { status: 500 })
  }
}

// GET - Check registration status
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: eventId } = await params
    const session = await getAuthSession()

    if (!session?.user?.id) {
      return NextResponse.json({ registered: false })
    }

    const registration = await prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId: session.user.id } },
    })

    return NextResponse.json({
      registered: !!registration,
      status: registration?.status || null,
    })
  } catch (error) {
    return NextResponse.json({ registered: false })
  }
}
