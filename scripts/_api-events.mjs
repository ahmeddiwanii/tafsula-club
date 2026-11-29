const BASE='http://localhost:3000'
async function login(email,password){
  const csrfRes=await fetch(BASE+'/api/auth/csrf')
  const {csrfToken}=await csrfRes.json()
  const cookieHeader=(csrfRes.headers.getSetCookie?.()||[]).map(c=>c.split(';')[0]).join('; ')
  const res=await fetch(BASE+'/api/auth/callback/credentials',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Cookie:cookieHeader},body:new URLSearchParams({csrfToken,email,password,callbackUrl:BASE+'/dashboard',json:'true'}),redirect:'manual'})
  const set=res.headers.getSetCookie?.()||[]
  return [...cookieHeader.split('; '), ...set.map(s=>s.split(';')[0])].join('; ')
}
;(async()=>{
  const c=await login('hr@tafsula.test','TafsulaBureau-2026!')
  const r=await fetch(BASE+'/api/events?includeAll=true',{headers:{Cookie:c}})
  const j=await r.json()
  const events=j.events||j
  console.log('status',r.status,'count',Array.isArray(events)?events.length:typeof events, Array.isArray(events)?events.slice(0,3).map(e=>e.title):j)
})().catch(e=>{console.error(e);process.exit(1)})
