const { loadEnvConfig } = require('@next/env')
loadEnvConfig(process.cwd())
const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()
;(async () => {
  const orgs = await p.organization.findMany({ select: { id: true, name: true } })
  for (const o of orgs) {
    const events = await p.event.findMany({
      where: { organizationId: o.id },
      select: { id: true, title: true, posterUrl: true, status: true, startAt: true, visibility: true },
      orderBy: { startAt: 'asc' },
    })
    console.log('\nORG', o.name, o.id, 'events=', events.length)
    for (const e of events.slice(0,15)) console.log(' -', e.status, e.visibility, e.title, (e.posterUrl||'').slice(40,90), e.startAt?.toISOString?.()?.slice(0,10))
  }
  await p.$disconnect()
})().catch(e=>{console.error(e);process.exit(1)})
