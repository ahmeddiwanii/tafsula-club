/**
 * Polish demo orgs for jury screenshots: NGO / youth-club tone + Unsplash posters.
 * Also ensures known test passwords work for screenshot logins.
 */
const { loadEnvConfig } = require("@next/env")
const { PrismaClient } = require("@prisma/client")
const { hash } = require("bcryptjs")

loadEnvConfig(process.cwd())
const prisma = new PrismaClient()

const U = (id, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

const IMG = {
  cover: U("photo-1488521787991-ed7bbaae773c"),
  logo: U("photo-1529156069898-49953e39b3ac", 800),
  workshop: U("photo-1524178232363-1fb2b075b655"),
  girls: U("photo-1529390079861-591de354faf5"),
  classroom: U("photo-1509062522246-3755977927d7"),
  community: U("photo-1559027615-cd4628902d4a"),
  stem: U("photo-1581091226825-a6a2a5aee158"),
  health: U("photo-1576091160399-112ba8d25d1d"),
  climate: U("photo-1464822759023-fed622ff2c3b"),
  mentorship: U("photo-1522202176988-66273c2fd55f"),
  talk: U("photo-1475721027785-f74eccf877e2"),
  team: U("photo-1522071820081-009f0129c71c"),
  night: U("photo-1492684223066-81342ee5ff30"),
  photo: U("photo-1452587925148-ce544e77e70d"),
  literacy: U("photo-1456513087080-7aca40f771fe"),
  sports: U("photo-1461896836934-ffe607ba6851"),
}

const PASSWORDS = {
  "admin@tafsula.test": "TafsulaAdmin-2026!",
  "hr@tafsula.test": "TafsulaBureau-2026!",
  "member@tafsula.test": "TafsulaMember-2026!",
  "demo.hr@tafsula.example": "TafsulaBureau-2026!",
}

const NAMES = [
  "Amira Ben Salah",
  "Youssef Trabelsi",
  "Sarra Mansouri",
  "Omar Khelifi",
  "Ines Gharbi",
  "Mehdi Jebali",
  "Nour Haddad",
  "Karim Bouazizi",
  "Lina Cherif",
  "Fatma Zouari",
  "Aya Ferjani",
  "Rami Sghaier",
  "Hiba Mejri",
  "Anis Lahmar",
  "Mariem Ayari",
  "Sami Bouzid",
]

function daysFromNow(d, h = 18) {
  const t = new Date()
  t.setDate(t.getDate() + d)
  t.setHours(h, 0, 0, 0)
  return t
}

const ORG_SPECS = {
  "test-org-maison": {
    name: "Bab el Amal Youth Hub",
    bio: "A Tunisian youth hub for education, volunteering, and civic skills. Open workshops, mentoring circles, and community actions with clear roles and real outcomes.",
    location: "Tunis, Tunisia",
    email: "hello@babelamal.example",
    events: [
      ["Youth Orientation Day", IMG.classroom, 5, 10, "GENERAL", "Maison de la Jeunesse, Tunis",
        "Welcome session for new volunteers: mission, safeguarding basics, and how teams work."],
      ["Community Photo Workshop", IMG.photo, 9, 15, "WORKSHOP", "Médina of Tunis",
        "Hands-on storytelling with phones and cameras. Document neighborhood stories ethically."],
      ["Girls Who Lead Forum", IMG.girls, 14, 17, "CONFERENCE", "Cité de la Culture, Tunis",
        "Leadership forum for young women mentors and mentees across Greater Tunis."],
      ["STEM Open Lab Weekend", IMG.stem, 18, 9, "TRAINING", "ENIT campus, Tunis",
        "Robotics and coding challenges for secondary-school teams, with coaches on site."],
      ["Open Community Night", IMG.night, 22, 18, "GENERAL", "Bab el Amal Hub, Tunis",
        "Public evening: short talks, youth project booths, and volunteering sign-up desks."],
      ["Neighborhood Clean-up", IMG.climate, 27, 8, "VOLUNTEERING", "Bab Bhar, Tunis",
        "Morning action with municipal partners — waste sorting demo and youth climate pledges."],
      ["Mentorship Circles: First Jobs", IMG.mentorship, 32, 16, "WORKSHOP", "Bab el Amal Hub, Tunis",
        "Small-group mentoring on CVs, interviews, and apprenticeships."],
      ["Youth Health Literacy Fair", IMG.health, 38, 10, "GENERAL", "Municipal Hall, Ariana",
        "Stands on mental health, nutrition, and first aid with local clinic partners."],
    ],
  },
  "demo-organization-20261030": {
    name: "Nour el Amal Collective",
    bio: "Community learning collective focused on literacy, sports for inclusion, and local volunteering across Sfax.",
    location: "Sfax, Tunisia",
    email: "contact@nourelamal.example",
    events: [
      ["After-School Literacy Circle", IMG.literacy, 6, 16, "TRAINING", "Public Library, Sfax",
        "Reading support for adolescents with volunteer tutors and take-home book kits."],
      ["Inclusive Sports Afternoon", IMG.sports, 11, 15, "GENERAL", "Municipal Stadium, Sfax",
        "Mixed-ability football and athletics with local coaches and family stands."],
      ["Volunteer Training Bootcamp", IMG.workshop, 16, 9, "TRAINING", "Nour el Amal Centre, Sfax",
        "Safeguarding, facilitation basics, and how to run a community booth."],
      ["Climate Walk & Pledge", IMG.climate, 21, 10, "VOLUNTEERING", "Corniche, Sfax",
        "Guided coastal walk with youth climate pledges and partner NGOs."],
      ["Parents & Mentors Evening", IMG.talk, 26, 18, "CONFERENCE", "Maison de la Culture, Sfax",
        "Short talks on pathways after school, scholarships, and apprenticeships."],
      ["Media for Good Studio", IMG.photo, 31, 14, "WORKSHOP", "Nour el Amal Centre, Sfax",
        "Create short videos and posters for community campaigns — phones welcome."],
    ],
  },
}

async function polishOrg(orgId, hrUserId, spec) {
  const now = new Date()
  await prisma.organization.update({
    where: { id: orgId },
    data: {
      name: spec.name,
      updatedAt: now,
      modulesJson: {
        recruitmentForm: {
          isOpen: true,
          title: `Join ${spec.name}`,
          description:
            "Tell us briefly how you want to contribute. We review every request within a few days.",
          fields: [
            { id: "why", label: "Why do you want to join?", type: "textarea", required: true },
            {
              id: "help",
              label: "What can you help with?",
              type: "select",
              required: true,
              options: [
                "Education support",
                "Events & logistics",
                "Media & content",
                "Community outreach",
                "Other",
              ],
            },
            { id: "phone", label: "Phone (optional)", type: "tel", required: false },
          ],
        },
        pointsFormula: {
          eventScanPoints: 15,
          eventEarlyBonus: 5,
          earlyWindowMinutes: 30,
          taskApprovedPoints: 10,
        },
      },
    },
  })

  await prisma.organizationProfile.upsert({
    where: { organizationId: orgId },
    update: {
      profileImageUrl: IMG.logo,
      coverImageUrl: IMG.cover,
      bio: spec.bio,
      contactEmail: spec.email,
      contactPhone: "+216 71 000 000",
      location: spec.location,
      website: "https://tafsula.example",
      galleryImagesJson: [IMG.community, IMG.classroom, IMG.girls, IMG.stem, IMG.climate, IMG.team],
      isPublic: true,
      updatedAt: now,
    },
    create: {
      organizationId: orgId,
      profileImageUrl: IMG.logo,
      coverImageUrl: IMG.cover,
      bio: spec.bio,
      contactEmail: spec.email,
      location: spec.location,
      isPublic: true,
      updatedAt: now,
    },
  })

  const members = await prisma.user.findMany({
    where: { organizationId: orgId, role: { in: ["MEMBER", "HR"] } },
    orderBy: { createdAt: "asc" },
    take: 20,
  })
  let ni = 0
  for (const m of members) {
    if (m.role === "HR") {
      await prisma.user.update({
        where: { id: m.id },
        data: {
          name: orgId === "test-org-maison" ? "Amine Bureau Lead" : "Sara Collective Lead",
          updatedAt: now,
        },
      })
      continue
    }
    await prisma.user.update({
      where: { id: m.id },
      data: { name: NAMES[ni % NAMES.length], updatedAt: now },
    })
    ni++
  }

  // Replace noisy legacy events with a clean curated set
  await prisma.event.deleteMany({ where: { organizationId: orgId } })

  for (let i = 0; i < spec.events.length; i++) {
    const [title, poster, day, hour, type, loc, desc] = spec.events[i]
    const id = `report-event-${orgId.slice(-8)}-${i}`
    const start = daysFromNow(day, hour)
    const end = new Date(start.getTime() + 3 * 3600 * 1000)
    await prisma.event.create({
      data: {
        id,
        organizationId: orgId,
        title,
        description: desc,
        type,
        format: "IN_PERSON",
        visibility: "PUBLIC",
        status: "UPCOMING",
        startAt: start,
        endAt: end,
        location: loc,
        venue: loc,
        posterUrl: poster,
        galleryImagesJson: [poster, IMG.team, IMG.community],
        summary: "Open registration for members and the public.",
        tags: ["youth", "community", "tunisia"],
        price: 0,
        currency: "TND",
        isApprovalRequired: false,
        maxParticipants: 80,
        createdById: hrUserId,
        createdAt: now,
        updatedAt: now,
      },
    })
  }

  await prisma.team.updateMany({
    where: { organizationId: orgId, name: { contains: "Media" } },
    data: { name: "Media & Storytelling", purpose: "Photo, video, recaps", updatedAt: now },
  })
}

async function main() {
  const now = new Date()
  for (const [email, password] of Object.entries(PASSWORDS)) {
    const hashed = await hash(password, 10)
    await prisma.user.updateMany({
      where: { email },
      data: { password: hashed, updatedAt: now },
    })
  }

  for (const [orgId, spec] of Object.entries(ORG_SPECS)) {
    const org = await prisma.organization.findUnique({ where: { id: orgId } })
    if (!org) continue
    const hr = await prisma.user.findFirst({
      where: { organizationId: orgId, role: "HR" },
    })
    if (!hr) continue
    await polishOrg(orgId, hr.id, spec)
    console.log("Polished", orgId, "→", spec.name, "with HR", hr.email)
  }

  // Keep a single pending join request for admin screenshot (avoid duplicates)
  await prisma.organizationJoinRequest.deleteMany({
    where: { contactEmail: "salma.jaziri@example.com", status: "PENDING" },
  }).catch(() => {})
  await prisma.organizationJoinRequest.create({
    data: {
      id: `report-join-hope-literacy`,
      orgName: "Hope Literacy Circle",
      orgType: "Association",
      contactName: "Salma Jaziri",
      contactEmail: "salma.jaziri@example.com",
      contactPhone: "+216 98 000 000",
      description:
        "A community literacy circle for adolescents in Sfax. We need a digital home for members, events, and volunteer hours.",
      websiteUrl: "https://example.com/hope-literacy",
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    },
  }).catch(async () => {
    await prisma.organizationJoinRequest.upsert({
      where: { id: "report-join-hope-literacy" },
      create: {
        id: "report-join-hope-literacy",
        orgName: "Hope Literacy Circle",
        orgType: "Association",
        contactName: "Salma Jaziri",
        contactEmail: "salma.jaziri@example.com",
        contactPhone: "+216 98 000 000",
        description: "A community literacy circle for adolescents in Sfax.",
        status: "PENDING",
        createdAt: now,
        updatedAt: now,
      },
      update: { status: "PENDING", updatedAt: now },
    })
  })

  // Soft-clean admin display name
  await prisma.user.updateMany({
    where: { email: "admin@tafsula.test" },
    data: { name: "Platform Admin", updatedAt: now },
  })

  console.log("Done. Logins:")
  console.log("  HR      hr@tafsula.test / TafsulaBureau-2026!")
  console.log("  Member  member@tafsula.test / TafsulaMember-2026!")
  console.log("  Admin   admin@tafsula.test / TafsulaAdmin-2026!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
