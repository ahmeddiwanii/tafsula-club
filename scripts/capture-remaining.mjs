import { chromium } from "playwright"
import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, "../docs/overleaf-rapport-user/figures")
const BASE = "http://localhost:3000"
const TEMP = path.join(process.env.LOCALAPPDATA || "", "Temp", "cursor", "screenshots")

// Pull any browser-MCP shots already taken
for (const name of [
  "screenshot_hr_home.png",
  "screenshot_hr_members.png",
  "screenshot_hr_recruitment.png",
  "screenshot_hr_events.png",
  "screenshot_hr_teams.png",
  "screenshot_member_home.png",
]) {
  const src = path.join(TEMP, name)
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(OUT, name))
    console.log("copied", name, Math.round(fs.statSync(path.join(OUT, name)).size / 1024) + "KB")
  }
}

async function loginCookies(email, password) {
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`)
  const { csrfToken } = await csrfRes.json()
  const cookieHeader = (csrfRes.headers.getSetCookie?.() || [])
    .map((c) => c.split(";")[0])
    .join("; ")
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: cookieHeader,
    },
    body: new URLSearchParams({
      csrfToken,
      email,
      password,
      callbackUrl: `${BASE}/dashboard`,
      json: "true",
    }),
    redirect: "manual",
  })
  return (res.headers.getSetCookie?.() || []).map((raw) => {
    const nameValue = raw.split(";")[0]
    const eq = nameValue.indexOf("=")
    return {
      name: nameValue.slice(0, eq),
      value: nameValue.slice(eq + 1),
      domain: "localhost",
      path: "/",
      httpOnly: /httponly/i.test(raw),
      secure: false,
      sameSite: "Lax",
    }
  })
}

async function capture(email, password, routes) {
  const cookies = await loginCookies(email, password)
  if (!cookies.some((c) => c.name.includes("session-token"))) {
    throw new Error("no session for " + email)
  }
  console.log("session", email)
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  })
  await context.addCookies(cookies)
  const page = await context.newPage()
  for (const { name, route, waitMs } of routes) {
    console.log("goto", route)
    await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {})
    await page.waitForTimeout(waitMs)
    await page.keyboard.press("Escape").catch(() => {})
    for (const label of [/dismiss guide/i, /hide this guide/i, /skip/i, /got it/i]) {
      const btn = page.getByRole("button", { name: label })
      if (await btn.first().isVisible({ timeout: 400 }).catch(() => false)) {
        await btn.first().click().catch(() => {})
      }
    }
    const fp = path.join(OUT, name)
    await page.screenshot({ path: fp, fullPage: false })
    console.log("OK", name, Math.round(fs.statSync(fp).size / 1024) + "KB", page.url())
  }
  await browser.close()
}

await capture("member@tafsula.test", "TafsulaMember-2026!", [
  { name: "screenshot_member_home.png", route: "/dashboard/member", waitMs: 25000 },
  { name: "screenshot_member_tasks.png", route: "/dashboard/member/tasks", waitMs: 20000 },
])
await capture("admin@tafsula.test", "TafsulaAdmin-2026!", [
  { name: "screenshot_admin_home.png", route: "/dashboard/admin", waitMs: 25000 },
  { name: "screenshot_admin_join_requests.png", route: "/dashboard/admin/join-requests", waitMs: 20000 },
])
await capture("hr@tafsula.test", "TafsulaBureau-2026!", [
  { name: "screenshot_hr_events.png", route: "/dashboard/hr/events", waitMs: 30000 },
  { name: "screenshot_hr_teams.png", route: "/dashboard/hr/teams", waitMs: 20000 },
  { name: "screenshot_hr_recruitment.png", route: "/dashboard/hr/recruitment", waitMs: 20000 },
])
console.log("DONE")
