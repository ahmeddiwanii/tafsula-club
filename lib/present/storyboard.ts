export type SceneId =
  | "problem"
  | "solution"
  | "dash-public"
  | "dash-hr"
  | "dash-member"
  | "dash-admin"
  | "tech"
  | "future"
  | "thanks"

export interface SceneMeta {
  id: SceneId
  label: string
  act: 1 | 2 | 3 | 4
  actLabel: string
}

/** Clear defense flow: Problem → Solution → Dashboards → Tech → Future → Thanks */
export const SCENES: SceneMeta[] = [
  { id: "problem", label: "Problem", act: 1, actLabel: "Context" },
  { id: "solution", label: "Solution", act: 1, actLabel: "Context" },
  { id: "dash-public", label: "Public & youth", act: 2, actLabel: "Dashboards" },
  { id: "dash-hr", label: "Bureau (HR)", act: 2, actLabel: "Dashboards" },
  { id: "dash-member", label: "Member", act: 2, actLabel: "Dashboards" },
  { id: "dash-admin", label: "Admin", act: 2, actLabel: "Dashboards" },
  { id: "tech", label: "Technologies", act: 3, actLabel: "Stack" },
  { id: "future", label: "Future upgrades", act: 4, actLabel: "Close" },
  { id: "thanks", label: "Thank you", act: 4, actLabel: "Close" },
]

export const PRESENT_SHOTS = {
  landing: "/present/screenshot_landing.png",
  assistant: "/present/screenshot_home_assistant.png",
  events: "/present/screenshot_public_events.png",
  login: "/present/screenshot_login.png",
  hrHome: "/present/screenshot_hr_home.png",
  hrEvents: "/present/screenshot_hr_events.png",
  hrRecruitment: "/present/screenshot_hr_recruitment.png",
  hrContacts: "/present/screenshot_hr_contacts.png",
  hrMembers: "/present/screenshot_hr_members.png",
  hrTeams: "/present/screenshot_hr_teams.png",
  memberHome: "/present/screenshot_member_home.png",
  memberTasks: "/present/screenshot_member_tasks.png",
  memberContacts: "/present/screenshot_member_contacts.png",
  adminHome: "/present/screenshot_admin_home.png",
  adminJoins: "/present/screenshot_admin_join_requests.png",
} as const

/** Tech logos via Simple Icons CDN (clear SVG marks) */
export const TECH_LOGOS = [
  {
    name: "Next.js",
    why: "App Router — public site, dashboards, and API routes",
    logo: "https://cdn.simpleicons.org/nextdotjs/161210",
  },
  {
    name: "React",
    why: "UI components for all role dashboards",
    logo: "https://cdn.simpleicons.org/react/61DAFB",
  },
  {
    name: "TypeScript",
    why: "Typed models and API contracts",
    logo: "https://cdn.simpleicons.org/typescript/3178C6",
  },
  {
    name: "Prisma",
    why: "ORM over PostgreSQL schema",
    logo: "https://cdn.simpleicons.org/prisma/2D3748",
  },
  {
    name: "PostgreSQL",
    why: "Primary database (Supabase / Neon)",
    logo: "https://cdn.simpleicons.org/postgresql/4169E1",
  },
  {
    name: "Supabase",
    why: "Hosted Postgres for the project",
    logo: "https://cdn.simpleicons.org/supabase/3FCF8E",
  },
  {
    name: "NextAuth",
    why: "Credentials login + JWT sessions",
    logo: "https://cdn.simpleicons.org/auth0/EB5424",
  },
  {
    name: "Tailwind CSS",
    why: "Styling across public and dashboards",
    logo: "https://cdn.simpleicons.org/tailwindcss/06B6D4",
  },
  {
    name: "Gemini",
    why: "Ask Tafsula assistant on the landing page",
    logo: "https://cdn.simpleicons.org/googlegemini/8E75B2",
  },
  {
    name: "Vercel",
    why: "Deployment target for the Next.js app",
    logo: "https://cdn.simpleicons.org/vercel/161210",
  },
] as const
