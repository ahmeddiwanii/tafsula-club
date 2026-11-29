const { loadEnvConfig } = require("@next/env")
loadEnvConfig(process.cwd())
const { PrismaClient } = require("@prisma/client")
const { hash } = require("bcryptjs")
const p = new PrismaClient()
const ORG = "test-org-maison"
const NAMES = [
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
]

async function main() {
  const now = new Date()
  const pw = await hash("TafsulaMember-2026!", 10)
  for (let i = 0; i < NAMES.length; i++) {
    const id = `report-member-${i}`
    const email = `member${i + 1}@babelamal.example`
    await p.user.upsert({
      where: { email },
      create: {
        id,
        email,
        name: NAMES[i],
        password: pw,
        role: "MEMBER",
        memberStatus: "ACCEPTED",
        organizationId: ORG,
        avatarId: (i % 8) + 1,
        createdAt: now,
        updatedAt: now,
      },
      update: {
        name: NAMES[i],
        role: "MEMBER",
        memberStatus: "ACCEPTED",
        organizationId: ORG,
        updatedAt: now,
      },
    })
    try {
      await p.organizationMembership.upsert({
        where: { userId_organizationId: { userId: id, organizationId: ORG } },
        create: {
          id: `report-memship-${i}`,
          userId: id,
          organizationId: ORG,
          role: "MEMBER",
          status: "ACCEPTED",
          createdAt: now,
          updatedAt: now,
        },
        update: { status: "ACCEPTED", role: "MEMBER", updatedAt: now },
      })
    } catch {
      try {
        await p.organizationMembership.create({
          data: {
            userId: id,
            organizationId: ORG,
            role: "MEMBER",
            status: "ACCEPTED",
            createdAt: now,
            updatedAt: now,
          },
        })
      } catch {}
    }
  }

  await p.user.update({
    where: { email: "member@tafsula.test" },
    data: { organizationId: ORG, memberStatus: "ACCEPTED", role: "MEMBER" },
  })

  const hr = await p.user.findFirst({ where: { email: "hr@tafsula.test" } })
  let team = await p.team.findFirst({ where: { organizationId: ORG } })
  if (!team) {
    team = await p.team.create({
      data: {
        id: "report-team-media",
        organizationId: ORG,
        name: "Media & Storytelling",
        purpose: "Photo, video, recaps",
        status: "ACTIVE",
        createdById: hr.id,
        createdAt: now,
        updatedAt: now,
      },
    })
  }

  const amira = await p.user.findUnique({ where: { email: "member@tafsula.test" } })
  try {
    await p.teamMember.create({
      data: {
        teamId: team.id,
        userId: amira.id,
        role: "MEMBER",
        status: "ACTIVE",
      },
    })
  } catch {}

  try {
    const task = await p.teamTask.upsert({
      where: { id: "report-task-1" },
      create: {
        id: "report-task-1",
        teamId: team.id,
        title: "Prepare orientation photo recap",
        description:
          "Collect 8 photos from Youth Orientation Day and write a 5-line caption.",
        priority: "MEDIUM",
        status: "OPEN",
        createdById: hr.id,
        dueDate: new Date(Date.now() + 5 * 864e5),
        createdAt: now,
        updatedAt: now,
      },
      update: { title: "Prepare orientation photo recap", updatedAt: now },
    })
    try {
      await p.teamTaskAssignment.create({
        data: {
          id: "report-task-assign-1",
          taskId: task.id,
          userId: amira.id,
          status: "ASSIGNED",
          acceptanceStatus: "ACCEPTED",
          createdAt: now,
          updatedAt: now,
        },
      })
    } catch {}
  } catch (e) {
    console.log("task err", e.message)
  }

  const count = await p.user.count({ where: { organizationId: ORG, role: "MEMBER" } })
  console.log("members now", count, "team", team.name)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => p.$disconnect())
