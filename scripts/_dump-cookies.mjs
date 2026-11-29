const BASE = 'http://localhost:3000'
async function loginCookies(email, password) {
  const csrfRes = await fetch(BASE + '/api/auth/csrf')
  const { csrfToken } = await csrfRes.json()
  const cookieHeader = (csrfRes.headers.getSetCookie?.() || []).map(c => c.split(';')[0]).join('; ')
  const body = new URLSearchParams({ csrfToken, email, password, callbackUrl: BASE + '/dashboard', json: 'true' })
  const res = await fetch(BASE + '/api/auth/callback/credentials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookieHeader },
    body,
    redirect: 'manual',
  })
  const set = res.headers.getSetCookie?.() || []
  console.log(JSON.stringify(set, null, 2))
}
loginCookies('member@tafsula.test','TafsulaMember-2026!')
