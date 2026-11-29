const { loadEnvConfig } = require('@next/env')
loadEnvConfig(process.cwd())
const { PrismaClient } = require('@prisma/client')
const p = new PrismaClient()
;(async () => {
  const u = await p.user.findUnique({ where: { email: 'member@tafsula.test' }, select: { id: true, role: true, organizationId: true, isPaused: true, pausedUntil: true } }).catch(async () => {
    return p.user.findUnique({ where: { email: 'member@tafsula.test' } })
  })
  console.log('user keys', Object.keys(u||{}))
  console.log(JSON.stringify(u, null, 2))
  const m = await p.membership.findMany({ where: { userId: u.id }, select: { status: true, organizationId: true, role: true } }).catch(() => null)
  console.log('memberships', m)
  await p.$disconnect()
})().catch(e=>{console.error(e);process.exit(1)})
