import { prisma } from "@/lib/db"
import { PRODUCT_KNOWLEDGE } from "./product-knowledge"
import { landingCopy } from "@/lib/landing-copy"
import type { Locale } from "@/lib/brand"

export type GroundingBundle = {
  fetchedAt: string
  organizations: Array<{
    id: string
    name: string
    bio: string | null
    location: string | null
    memberCount: number
    eventCount: number
    url: string
    joinUrl: string
  }>
  events: Array<{
    id: string
    title: string
    description: string | null
    startAt: string
    endAt: string | null
    location: string | null
    venue: string | null
    format: string
    type: string
    visibility: string
    status: string
    price: number
    maxParticipants: number | null
    registrationCount: number
    organizationId: string
    organizationName: string
    url: string
  }>
  faq: Array<{ q: string; a: string }>
  productKnowledge: string
}

let cache: { at: number; data: GroundingBundle } | null = null
const TTL_MS = 45_000

export async function getAssistantGrounding(
  locale: Locale = "en"
): Promise<GroundingBundle> {
  const now = Date.now()
  if (cache && now - cache.at < TTL_MS) {
    return {
      ...cache.data,
      faq: landingCopy[locale]?.faq || landingCopy.en.faq,
    }
  }

  const [organizations, events] = await Promise.all([
    prisma.organization.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        organizationProfile: {
          select: {
            bio: true,
            location: true,
            isPublic: true,
          },
        },
        _count: { select: { user: true, event: true } },
      },
    }),
    prisma.event.findMany({
      where: {
        visibility: { in: ["PUBLIC", "ORG_ONLY"] },
        status: { not: "CANCELLED" },
        // Prefer upcoming/ongoing nights for visitor questions about "when".
        startAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) },
      },
      take: 60,
      orderBy: { startAt: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        startAt: true,
        endAt: true,
        location: true,
        venue: true,
        format: true,
        type: true,
        visibility: true,
        status: true,
        price: true,
        maxParticipants: true,
        organization: { select: { id: true, name: true } },
        _count: { select: { registrations: true } },
      },
    }),
  ])

  const data: GroundingBundle = {
    fetchedAt: new Date().toISOString(),
    organizations: organizations
      .filter((o) => o.organizationProfile?.isPublic !== false)
      .map((o) => ({
        id: o.id,
        name: o.name,
        bio: o.organizationProfile?.bio ?? null,
        location: o.organizationProfile?.location ?? null,
        memberCount: o._count.user,
        eventCount: o._count.event,
        url: `/organizations/${o.id}`,
        joinUrl: `/organizations/${o.id}/join`,
      })),
    events: events.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description
        ? e.description.slice(0, 600)
        : null,
      startAt: e.startAt.toISOString(),
      endAt: e.endAt ? e.endAt.toISOString() : null,
      location: e.location,
      venue: e.venue,
      format: e.format,
      type: e.type,
      visibility: e.visibility,
      status: e.status,
      price: e.price,
      maxParticipants: e.maxParticipants,
      registrationCount: e._count.registrations,
      organizationId: e.organization.id,
      organizationName: e.organization.name,
      url: `/events/${e.id}`,
    })),
    faq: landingCopy[locale]?.faq || landingCopy.en.faq,
    productKnowledge: PRODUCT_KNOWLEDGE,
  }

  cache = { at: now, data }
  return data
}

export function formatGroundingForPrompt(bundle: GroundingBundle): string {
  const orgLines = bundle.organizations
    .map(
      (o) =>
        `- ${o.name} (id:${o.id}) · members:${o.memberCount} · events:${o.eventCount} · loc:${o.location || "—"} · ${o.url} · join:${o.joinUrl}${o.bio ? ` · bio:${o.bio.slice(0, 160)}` : ""}`
    )
    .join("\n")

  const eventLines = bundle.events
    .map((e) => {
      const when = e.endAt
        ? `${e.startAt} → ${e.endAt}`
        : e.startAt
      return `- ${e.title} (id:${e.id}) · org:${e.organizationName} · when:${when} · status:${e.status} · visibility:${e.visibility} · format:${e.format} · place:${e.venue || e.location || "—"} · price:${e.price} · regs:${e.registrationCount}${e.maxParticipants != null ? `/${e.maxParticipants}` : ""} · ${e.url}${e.description ? ` · about:${e.description.slice(0, 220)}` : ""}`
    })
    .join("\n")

  const faqLines = bundle.faq
    .map((f) => `Q: ${f.q}\nA: ${f.a}`)
    .join("\n\n")

  return [
    `## Live catalog (fetchedAt ${bundle.fetchedAt})`,
    `### Organizations (${bundle.organizations.length})`,
    orgLines || "(none indexed)",
    `### Events (${bundle.events.length})`,
    eventLines || "(none indexed)",
    `### Landing FAQ`,
    faqLines,
    `### Product rules`,
    bundle.productKnowledge,
  ].join("\n\n")
}
