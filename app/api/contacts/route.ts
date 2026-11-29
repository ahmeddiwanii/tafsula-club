import { getAuthSession } from "@/lib/request-auth"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

type Visibility = "PRIVATE" | "ORG" | "MEMBERS"

function normalizeVisibility(
  raw: unknown,
  isGeneral?: boolean
): Visibility {
  const v = typeof raw === "string" ? raw.toUpperCase() : ""
  if (v === "PRIVATE" || v === "ORG" || v === "MEMBERS") return v
  // Legacy fallback
  return isGeneral ? "ORG" : "PRIVATE"
}

function isHR(role?: string | null) {
  return role === "HR" || role === "SUPERADMIN"
}

// GET — Fetch contacts for the caller's active organization (scoped by role/visibility)
export async function GET(req: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user?.id || !session?.user?.organizationId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search") || ""
    const onlyGeneral = searchParams.get("general") === "true"
    const visibilityFilter = searchParams.get("visibility")
    const addedById = searchParams.get("addedById")
    const hr = isHR(session.user.role)

    const where: Record<string, unknown> = {
      organizationId: session.user.organizationId,
    }

    if (addedById) {
      where.addedById = addedById
    }

    if (onlyGeneral) {
      where.visibility = { in: ["ORG", "MEMBERS"] }
    }

    if (
      visibilityFilter === "PRIVATE" ||
      visibilityFilter === "ORG" ||
      visibilityFilter === "MEMBERS"
    ) {
      where.visibility = visibilityFilter
    }

    // Members (non-HR): own private contacts + MEMBERS-shared club contacts
    if (!hr && !addedById) {
      where.OR = [
        { addedById: session.user.id },
        { visibility: "MEMBERS" },
      ]
    }

    if (search) {
      const searchClause = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { organization: { contains: search, mode: "insensitive" } },
        { role: { contains: search, mode: "insensitive" } },
      ]
      if (where.OR) {
        // Combine role scope with search
        where.AND = [{ OR: where.OR }, { OR: searchClause }]
        delete where.OR
      } else {
        where.OR = searchClause
      }
    }

    const contacts = await prisma.contact.findMany({
      where,
      include: {
        addedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ contacts })
  } catch (error) {
    console.error("Error fetching contacts:", error)
    return NextResponse.json({ error: "Failed to fetch contacts" }, { status: 500 })
  }
}

// POST — Create a new contact
export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user?.id || !session?.user?.organizationId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const {
      name,
      email,
      phone,
      organization,
      role,
      description,
      howMet,
      tags,
      isGeneral,
      visibility: rawVisibility,
    } = body

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const hr = isHR(session.user.role)
    // Members can only create PRIVATE contacts; HR chooses ORG or MEMBERS (or PRIVATE)
    let visibility = normalizeVisibility(rawVisibility, isGeneral)
    if (!hr) visibility = "PRIVATE"
    if (hr && visibility === "PRIVATE" && isGeneral === true) visibility = "ORG"

    const contact = await prisma.contact.create({
      data: {
        name: name.trim(),
        email: email || null,
        phone: phone || null,
        organization: organization || null,
        role: role || null,
        description: description || null,
        howMet: howMet || null,
        tags: tags || null,
        visibility,
        isGeneral: visibility === "ORG" || visibility === "MEMBERS",
        organizationId: session.user.organizationId,
        addedById: session.user.id,
      },
      include: {
        addedBy: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json({ contact })
  } catch (error) {
    console.error("Error creating contact:", error)
    return NextResponse.json({ error: "Failed to create contact" }, { status: 500 })
  }
}

// PATCH — Update a contact (HR or owner). Only HR can change visibility to ORG/MEMBERS.
export async function PATCH(req: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user?.id || !session?.user?.organizationId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { id, ...rest } = body

    if (!id) {
      return NextResponse.json({ error: "Contact ID is required" }, { status: 400 })
    }

    const existing = await prisma.contact.findFirst({
      where: { id, organizationId: session.user.organizationId },
    })

    if (!existing) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 })
    }

    const hr = isHR(session.user.role)
    if (!hr && existing.addedById !== session.user.id) {
      return NextResponse.json({ error: "Not authorized to edit this contact" }, { status: 403 })
    }

    const data: Record<string, unknown> = {}
    for (const key of [
      "name",
      "email",
      "phone",
      "organization",
      "role",
      "description",
      "howMet",
      "tags",
    ] as const) {
      if (rest[key] !== undefined) data[key] = rest[key]
    }

    if (hr && (rest.visibility !== undefined || rest.isGeneral !== undefined)) {
      const visibility = normalizeVisibility(rest.visibility, rest.isGeneral)
      data.visibility = visibility
      data.isGeneral = visibility === "ORG" || visibility === "MEMBERS"
    } else if (!hr) {
      // Members cannot escalate visibility
      data.visibility = "PRIVATE"
      data.isGeneral = false
    }

    const contact = await prisma.contact.update({
      where: { id },
      data,
      include: {
        addedBy: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json({ contact })
  } catch (error) {
    console.error("Error updating contact:", error)
    return NextResponse.json({ error: "Failed to update contact" }, { status: 500 })
  }
}

// DELETE
export async function DELETE(req: NextRequest) {
  try {
    const session = await getAuthSession()
    if (!session?.user?.id || !session?.user?.organizationId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Contact ID is required" }, { status: 400 })
    }

    const existing = await prisma.contact.findFirst({
      where: { id, organizationId: session.user.organizationId },
    })

    if (!existing) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 })
    }

    const hr = isHR(session.user.role)
    if (!hr && existing.addedById !== session.user.id) {
      return NextResponse.json({ error: "Not authorized to delete this contact" }, { status: 403 })
    }

    await prisma.contact.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting contacts:", error)
    return NextResponse.json({ error: "Failed to delete contact" }, { status: 500 })
  }
}
