import { chromium } from "playwright"
import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, "../docs/overleaf-rapport-user/figures")
const BASE = process.env.APP_URL || "http://localhost:3000"
const MIN_BYTES = 40000

const SHOTS = [
  { name: "screenshot_landing.png", path: "/", auth: null },
  { name: "screenshot_public_events.png", path: "/events", auth: null },
  { name: "screenshot_login.png", path: "/auth/login", auth: null },
  {
    name: "screenshot_hr_home.png",
    path: "/dashboard/hr",
    auth: ["hr@tafsula.test", "TafsulaBureau-2026!"],
  },
  {
    name: "screenshot_hr_members.png",
    path: "/dashboard/hr/members",
    auth: ["hr@tafsula.test", "TafsulaBureau-2026!"],
  },
  {
    name: "screenshot_hr_recruitment.png",
    path: "/dashboard/hr/recruitment",
    auth: ["hr@tafsula.test", "TafsulaBureau-2026!"],
  },
  {
    name: "screenshot_hr_events.png",
    path: "/dashboard/hr/events",
    auth: ["hr@tafsula.test", "TafsulaBureau-2026!"],
  },
  {
    name: "screenshot_hr_teams.png",
    path: "/dashboard/hr/teams",
    auth: ["hr@tafsula.test", "TafsulaBureau-2026!"],
  },
  {
    name: "screenshot_hr_contacts.png",
    path: "/dashboard/hr/contacts",
    auth: ["hr@tafsula.test", "TafsulaBureau-2026!"],
  },
  {
    name: "screenshot_member_home.png",
    path: "/dashboard/member",
    auth: ["member@tafsula.test", "TafsulaMember-2026!"],
  },
  {
    name: "screenshot_member_tasks.png",
    path: "/dashboard/member/tasks",
    auth: ["member@tafsula.test", "TafsulaMember-2026!"],
  },
  {
    name: "screenshot_member_contacts.png",
    path: "/dashboard/member/contacts",
    auth: ["member@tafsula.test", "TafsulaMember-2026!"],
  },
  {
    name: "screenshot_home_assistant.png",
    path: "/",
    auth: null,
    openAssistant: true,
  },
  {
    name: "screenshot_admin_home.png",
    path: "/dashboard/admin",
    auth: ["admin@tafsula.test", "TafsulaAdmin-2026!"],
  },
  {
    name: "screenshot_admin_join_requests.png",
    path: "/dashboard/admin/join-requests",
    auth: ["admin@tafsula.test", "TafsulaAdmin-2026!"],
  },
]

function needsCapture(name) {
  if (process.env.FORCE_ALL === "1") return true
  const only = process.env.ONLY?.split(",").map((s) => s.trim()).filter(Boolean)
  if (only?.length) return only.includes(name)
  const fp = path.join(OUT, name)
  if (!fs.existsSync(fp)) return true
  return fs.statSync(fp).size < MIN_BYTES
}

async function dismissGuides(page) {
  for (const label of [/dismiss guide/i, /hide this guide/i, /got it/i, /skip/i]) {
    const btn = page.getByRole("button", { name: label })
    if (await btn.first().isVisible().catch(() => false)) {
      await btn.first().click().catch(() => {})
      await page.waitForTimeout(250)
    }
  }
}

async function shot(page, name) {
  await page.waitForTimeout(1800)
  await dismissGuides(page)
  // hide sticky banners if any
  await page.addStyleTag({
    content: `[data-tour],[data-sonner-toaster],.driver-overlay,.driver-popover{display:none!important}`,
  }).catch(() => {})
  await page.screenshot({ path: path.join(OUT, name), fullPage: false })
  const size = fs.statSync(path.join(OUT, name)).size
  console.log("OK", name, `${Math.round(size / 1024)}KB`)
}

async function login(page, email, password) {
  console.log("login", email)
  await page.goto(`${BASE}/auth/login`, { waitUntil: "domcontentloaded", timeout: 90000 })
  await page.waitForSelector('input[type="password"]', { timeout: 30000 })
  await page.locator('input[type="email"]').first().fill(email)
  await page.locator('input[type="password"]').fill(password)
  await page.locator('button[type="submit"]').click()

  const deadline = Date.now() + 90000
  while (Date.now() < deadline) {
    const url = page.url()
    if (!url.includes("/auth/login")) {
      console.log("logged in →", url)
      await page.waitForTimeout(1500)
      return
    }
    const err = await page.locator(".text-red-400, .text-red-500, [class*='red']").first().textContent().catch(() => null)
    if (err && /invalid|error|network/i.test(err)) {
      throw new Error(`Login failed for ${email}: ${err}`)
    }
    // Client-side router.push can be slow — poll session cookie
    const cookies = await page.context().cookies()
    const hasSession = cookies.some((c) => /session|next-auth|token/i.test(c.name) && c.value)
    if (hasSession && url.includes("/auth/login")) {
      console.log("session cookie present, forcing /dashboard navigation")
      await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded", timeout: 90000 })
      await page.waitForTimeout(2000)
      if (!page.url().includes("/auth/login")) {
        console.log("logged in →", page.url())
        return
      }
    }
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: path.join(OUT, `_login_fail_${email.split("@")[0]}.png`) }).catch(() => {})
  throw new Error(`Login timeout for ${email} still at ${page.url()}`)
}

async function gotoSafe(page, urlPath) {
  const url = `${BASE}${urlPath}`
  console.log("goto", urlPath)
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 })
  await page.waitForTimeout(2200)
  await dismissGuides(page)
}

async function main() {
  const todo = SHOTS.filter((s) => needsCapture(s.name))
  console.log(
    "capturing",
    todo.length,
    "of",
    SHOTS.length,
    "→",
    todo.map((t) => t.name).join(", ") || "(none)"
  )
  if (!todo.length) {
    console.log("DONE all screenshots already present", OUT)
    return
  }

  // Prefer bundled Chromium for reliability; fall back to Edge
  let browser
  try {
    browser = await chromium.launch({ headless: true })
  } catch {
    browser = await chromium.launch({ headless: true, channel: "msedge" })
  }
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(45000)
  page.setDefaultNavigationTimeout(90000)

  let currentAuth = null

  for (const item of todo) {
    const authKey = item.auth ? item.auth.join("|") : "public"
    if (authKey !== currentAuth) {
      await context.clearCookies()
      if (item.auth) {
        await login(page, item.auth[0], item.auth[1])
      }
      currentAuth = authKey
    }
    await gotoSafe(page, item.path)
    // If auth bounced us to login, re-login once
    if (item.auth && page.url().includes("/auth/login")) {
      console.warn("bounced to login, retrying auth")
      await login(page, item.auth[0], item.auth[1])
      await gotoSafe(page, item.path)
    }
    if (item.openAssistant) {
      const openBtn = page.getByRole("button", { name: /ask tafsula|demander à tafsula|اسأل تافسولا/i })
      if (await openBtn.first().isVisible().catch(() => false)) {
        await openBtn.first().click()
        await page.waitForTimeout(800)
      }
    }
    await shot(page, item.name)
  }

  await browser.close()
  console.log("DONE", OUT)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
