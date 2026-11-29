import { getAuthSession } from "@/lib/request-auth"
import { NextResponse } from "next/server"
import { prisma } from "../../../../../../lib/db"
import type { NextRequest } from "next/server"
import { updateMemberCredits } from "@/lib/credits"
import { calcAttendancePoints, resolvePointsFormula } from "@/lib/points"
import { geofenceFromPoints, haversineMeters, isValidLatLng } from "@/lib/geo"

const SEED_CHECKINS = 5

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAuthSession()

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized", loginRequired: true }, { status: 401 })
  }

  try {
    const body = await req.json().catch(() => ({}))
    const qrCode = body.qrCode || body.code
    const lat = body.lat ?? body.latitude
    const lng = body.lng ?? body.longitude
    const { id: eventId } = await params

    if (!qrCode) {
      return NextResponse.json({ error: "QR code is required" }, { status: 400 })
    }

    if (!isValidLatLng(lat, lng)) {
      return NextResponse.json(
        {
          error:
            "Location is required to check in. Allow GPS on your phone and try again.",
          needsLocation: true,
        },
        { status: 400 },
      )
    }

    const qrCodeRecord = await prisma.eventQRCode.findUnique({
      where: { code: qrCode },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            startAt: true,
            organizationId: true,
            geofenceLat: true,
            geofenceLng: true,
            geofenceRadiusM: true,
            organization: { select: { modulesJson: true, name: true } },
          },
        },
      },
    })

    if (!qrCodeRecord) {
      return NextResponse.json({ error: "Invalid QR code" }, { status: 400 })
    }

    if (qrCodeRecord.eventId !== eventId) {
      return NextResponse.json({ error: "QR code does not match this event" }, { status: 400 })
    }

    const event = qrCodeRecord.event
    const scannedAt = new Date()

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        userId_organizationId: {
          userId: session.user.id,
          organizationId: event.organizationId,
        },
      },
    })
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { organizationId: true, memberStatus: true, role: true },
    })

    const inClub =
      membership?.status === "ACCEPTED" ||
      (user?.organizationId === event.organizationId &&
        user?.memberStatus === "ACCEPTED" &&
        (user.role === "MEMBER" || user.role === "HR"))

    if (!inClub) {
      return NextResponse.json(
        { error: "You need to be an approved member of this club to check in" },
        { status: 403 },
      )
    }

    const existing = await prisma.eventAttendance.findUnique({
      where: {
        eventId_userId: { eventId, userId: session.user.id },
      },
    })

    if (existing?.status === "ATTENDED" && (existing.pointsAwarded || 0) > 0) {
      return NextResponse.json({
        success: true,
        alreadyCheckedIn: true,
        message: "You already checked in",
        attendance: existing,
        checkInTime: existing.checkInTime || existing.scannedAt,
        pointsAwarded: existing.pointsAwarded,
      })
    }

    // GPS geofence: first N successful check-ins seed the venue range
    const priorWithGps = await prisma.eventAttendance.findMany({
      where: {
        eventId,
        status: "ATTENDED",
        checkInLat: { not: null },
        checkInLng: { not: null },
        NOT: { userId: session.user.id },
      },
      orderBy: { checkInTime: "asc" },
      take: SEED_CHECKINS,
      select: { checkInLat: true, checkInLng: true },
    })

    let fenceLat = event.geofenceLat
    let fenceLng = event.geofenceLng
    let fenceRadius = event.geofenceRadiusM

    if (priorWithGps.length >= SEED_CHECKINS) {
      if (
        fenceLat == null ||
        fenceLng == null ||
        fenceRadius == null ||
        !Number.isFinite(fenceLat) ||
        !Number.isFinite(fenceLng) ||
        !Number.isFinite(fenceRadius)
      ) {
        const fence = geofenceFromPoints(
          priorWithGps.map((p) => ({ lat: p.checkInLat!, lng: p.checkInLng! })),
        )
        fenceLat = fence.lat
        fenceLng = fence.lng
        fenceRadius = fence.radiusM
        await prisma.event.update({
          where: { id: eventId },
          data: {
            geofenceLat: fenceLat,
            geofenceLng: fenceLng,
            geofenceRadiusM: fenceRadius,
          },
        })
      }

      const distanceM = haversineMeters(fenceLat!, fenceLng!, lat, lng)
      if (distanceM > fenceRadius!) {
        return NextResponse.json(
          {
            error: "You are not at the event. Check-in declined — move closer to the venue and try again.",
            declined: true,
            distanceM: Math.round(distanceM),
            allowedRadiusM: Math.round(fenceRadius!),
          },
          { status: 403 },
        )
      }
    }

    const formula = resolvePointsFormula(event.organization.modulesJson)
    const { points, breakdown } = calcAttendancePoints({
      formula,
      eventStartAt: new Date(event.startAt),
      scannedAt,
    })

    const attendance = await prisma.eventAttendance.upsert({
      where: {
        eventId_userId: { eventId, userId: session.user.id },
      },
      update: {
        status: "ATTENDED",
        checkInTime: existing?.checkInTime || scannedAt,
        scannedAt,
        scannerUserId: session.user.id,
        qrCodeId: qrCodeRecord.id,
        pointsAwarded: points,
        checkInLat: lat,
        checkInLng: lng,
      },
      create: {
        eventId,
        userId: session.user.id,
        status: "ATTENDED",
        checkInTime: scannedAt,
        scannedAt,
        scannerUserId: session.user.id,
        qrCodeId: qrCodeRecord.id,
        pointsAwarded: points,
        checkInLat: lat,
        checkInLng: lng,
      },
    })

    // After the 5th seed check-in, lock geofence if not already set
    if (priorWithGps.length + 1 >= SEED_CHECKINS && (event.geofenceLat == null || event.geofenceRadiusM == null)) {
      const seeds = [
        ...priorWithGps.map((p) => ({ lat: p.checkInLat!, lng: p.checkInLng! })),
        { lat, lng },
      ].slice(0, SEED_CHECKINS)
      const fence = geofenceFromPoints(seeds)
      await prisma.event.update({
        where: { id: eventId },
        data: {
          geofenceLat: fence.lat,
          geofenceLng: fence.lng,
          geofenceRadiusM: fence.radiusM,
        },
      })
    }

    await prisma.eventQRCode.update({
      where: { code: qrCode },
      data: { totalScans: { increment: 1 } },
    })

    await prisma.userEventStats.upsert({
      where: {
        userId_organizationId: {
          userId: session.user.id,
          organizationId: event.organizationId,
        },
      },
      update: { totalAttended: { increment: existing?.status === "ATTENDED" ? 0 : 1 } },
      create: {
        userId: session.user.id,
        organizationId: event.organizationId,
        totalAttended: 1,
      },
    })

    if (!existing || !(existing.pointsAwarded > 0)) {
      await updateMemberCredits(
        session.user.id,
        event.organizationId,
        points,
        `Checked in to "${event.title}" at ${scannedAt.toISOString()} (+${breakdown.base}${breakdown.earlyBonus ? ` +${breakdown.earlyBonus} early` : ""})`,
      )
    }

    return NextResponse.json({
      success: true,
      message: "You’re checked in",
      attendance,
      checkInTime: scannedAt,
      pointsAwarded: points,
      breakdown,
      eventTitle: event.title,
      organizationName: event.organization.name,
    })
  } catch (error) {
    console.error("Error scanning QR code:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
