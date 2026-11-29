const BASE = 'http://localhost:3000'
async function login(email, password) {
  const csrfRes = await fetch(BASE + '/api/auth/csrf')
  const { csrfToken } = await csrfRes.json()
  const cookies = csrfRes.headers.getSetCookie?.() || []
  const cookieHeader = cookies.map(c => c.split(';')[0]).join('; ')
  console.log('csrf', csrfToken?.slice(0,20), 'cookie', cookieHeader.slice(0,80))
  const body = new URLSearchParams({
    csrfToken,
    email,
    password,
    callbackUrl: BASE + '/dashboard',
    json: 'true',
  })
  const res = await fetch(BASE + '/api/auth/callback/credentials', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: cookieHeader,
    },
    body,
    redirect: 'manual',
  })
  const set = res.headers.getSetCookie?.() || []
  console.log(email, 'status', res.status, 'location', res.headers.get('location'))
  console.log('set-cookie names', set.map(s => s.split('=')[0]))
  const text = await res.text()
  console.log('body', text.slice(0, 200))
  return set
}
;(async () => {
  await login('hr@tafsula.test', 'TafsulaBureau-2026!')
  await login('member@tafsula.test', 'TafsulaMember-2026!')
  await login('admin@tafsula.test', 'TafsulaAdmin-2026!')
})().catch(e => { console.error(e); process.exit(1) })
