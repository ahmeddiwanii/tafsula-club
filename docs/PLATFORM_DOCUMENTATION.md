# Tafsula — Complete Platform Documentation

> **Purpose of this document**  
> Exhaustive reference of what the Tafsula codebase actually implements.  
> Intended to be given to another AI (or a human) to draft a university *rapport de projet / rapport de stage*.  
> **Do not invent features beyond this file.** Prefer citing paths and model names listed here.  
> DISC assessment UI was removed from the product surface; DISC-related DB tables may still exist as legacy.

**Project name:** Tafsula  
**Tagline / positioning:** Club operating system for youth organizations (Tunisia-first).  
**Repository type:** Full-stack TypeScript monorepo (web + optional mobile API).  
**Primary language of product UI:** English (with FR/AR i18n on public landing).  
**Academic UML pack:** `docs/uml/` (PlantUML) + `docs/overleaf-rapport/` (LaTeX report skeleton).

---

## 1. One-paragraph product summary

Tafsula is a **multi-tenant web platform** where:

1. The **public** discovers clubs and events.  
2. A **person without a club** (`REGULAR_USER`) can create an account, register for public events, and request to join clubs.  
3. A **club bureau** (`HR`) runs membership, recruitment forms, invites, teams, tasks, events (QR/attendance), points, ideas, and news.  
4. A **member** (`MEMBER`) uses a club dashboard for tasks, events, teams, posts, ideas, and points.  
5. A **platform admin** (`SUPERADMIN`) oversees clubs, users, and club-creation requests across the whole platform.

---

## 2. Technology stack

| Layer | Technology | Notes |
|--------|------------|--------|
| Framework | **Next.js 15** (App Router) | `app/` directory |
| Language | **TypeScript** | |
| UI | React 18, Tailwind CSS, Radix UI, Framer Motion, Lucide, Recharts, Sonner | Brand: pomegranate / jasmine / night greens; fonts Figtree + Fraunces |
| Auth | **NextAuth v4** | Credentials provider, **JWT** sessions, Prisma adapter present |
| Password hashing | **bcryptjs** | |
| ORM | **Prisma 6** | `prisma/schema.prisma` |
| Database | **PostgreSQL** | Typically Supabase (`DATABASE_URL` + `DIRECT_URL`) |
| Email | **nodemailer** | Optional SMTP; soft-fail if unset |
| QR | `qrcode` package | Event check-in |
| Hosting target | Vercel + hosted Postgres | |
| Mobile | REST under `app/api/mobile/*` + `app/api/auth/mobile/*` | Separate from web UI |
| Optional AI | Gemini (`GEMINI_API_KEY`) + optional GROQ/OpenAI | **Home Ask Tafsula chatbot** (public, grounded on catalog) + Story Studio (bureau) |

### Key npm scripts (`package.json`)

- `npm run dev` — local Next server  
- `npm run build` — `prisma generate && next build`  
- `npm run seed:test` / `npm run seed:demo-rich` — demo data  

### Environment variables (from `.env.example`)

- `DATABASE_URL`, `DIRECT_URL`  
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`  
- Optional SMTP: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (project also uses `SMTP_TLS_INSECURE` in some invite flows for self-signed certs)  
- Optional seed passwords / admin email  
- Optional AI keys for Story Studio  

---

## 3. High-level architecture

```
[Browser / Mobile client]
        │
        ▼
[Next.js App Router]
  ├─ Public pages (app/*.tsx)
  ├─ Auth pages (app/auth/*)
  ├─ Role dashboards (app/dashboard/{admin|hr|member})
  └─ API Route Handlers (app/api/**/route.ts)
        │
        ├─ lib/auth.ts, lib/request-auth.ts, middleware.ts
        ├─ lib/membership.ts, lib/credits.ts, lib/points.ts
        ├─ lib/email.ts, lib/notifications.ts
        └─ Prisma Client (lib/db.ts)
                │
                ▼
        [PostgreSQL]
```

**Style:** Modular monolith — business logic lives in **API routes + `lib/` helpers**, not a classic layered “Controller / Service / Repository” package tree.

**Tenancy:** Almost all club data is scoped by `organizationId`. A user may have many `organizationMembership` rows; `user.organizationId` is the **active club context**.

---

## 4. Actors / roles (authoritative)

Defined in Prisma enum `user_role` and TypeScript `UserRole` in `lib/auth.ts`:

| Role | Code value | Meaning |
|------|------------|---------|
| Platform admin | `SUPERADMIN` | Cross-org oversight |
| Bureau | `HR` | Manages one (active) organization |
| Club member | `MEMBER` | Belongs to org(s); member dashboard |
| Public user | `REGULAR_USER` | Account without required club; event discovery / join |

### Member status (`member_status`)

| Status | Meaning in product |
|--------|--------------------|
| `TEST_PENDING` | Legacy / invited-like state still in schema |
| `AWAITING_HR` | Join request waiting for bureau |
| `ACCEPTED` | Active membership |
| `REJECTED` | Declined / removed |

### Access control mechanisms

1. **`middleware.ts`**  
   - Unauthenticated users cannot open `/dashboard/*`.  
   - Path prefixes enforced: `/dashboard/admin` → SUPERADMIN only; `/dashboard/hr` → HR; `/dashboard/member` → MEMBER.  
   - MEMBER + `AWAITING_HR` → forced to `/dashboard/member/waiting`.  
   - MEMBER + `REJECTED` → login with rejected message.  

2. **`app/dashboard/page.tsx`** post-login router:  
   - SUPERADMIN → `/dashboard/admin`  
   - HR → `/dashboard/hr`  
   - REGULAR_USER → `/events`  
   - else (MEMBER) → `/dashboard/member`  

3. **API routes** check session via `getAuthSession()` / `getServerSession` and often `organizationId` + role.

4. **Freeze / pause:** stored in `organizationMembership.answersJson.frozen`; member layout redirects to `/dashboard/member/paused`.

---

## 5. Domain model (database)

Source of truth: `prisma/schema.prisma`.

### 5.1 Core identity & clubs

**`user`**  
`id`, `name`, `email` (unique), `password`, `memberCode` (unique, private join ID e.g. TAF-*), `role`, `avatarId`, `memberStatus`, `organizationId` (active club), `invitedById`, timestamps.

**`organization`**  
`id`, `name`, `createdById`, `modulesJson` (JSON: recruitment form + points formula), timestamps.  
Relations: users, teams, projects, proposals, events, resources, profile, posts, credits, memberships, collaborations, contacts, featureAccess.

**`organizationMembership`**  
Multi-club link: `userId`, `organizationId`, `role`, `status`, `answersJson` (recruitment answers + freeze flags), `inviteToken`, `invitedById`. Unique `(userId, organizationId)`.

**`organizationProfile`**  
Public club profile: images, bio, contact, location, website, gallery, `isPublic`.

**`organizationJoinRequest`**  
Someone requesting to **create a new club on the platform** (not join an existing one): orgName, contact info, description, status PENDING/APPROVED/REJECTED, reviewedBy superadmin.

**`profile`**  
User profile: headline, bio, location, roleTitle, experienceJson, skillsJson, etc.

**`certificate`**, **`skill`**, **`userSkill`**  
Profile credentials / skills (present in schema).

### 5.2 Events

**`event`**  
Owned by organization. Fields include: title, description, type, format, price, currency,  
`visibility` ∈ {`PUBLIC`, `ORG_ONLY`, `MEMBERS_ONLY`, `PRIVATE`},  
`isApprovalRequired`, `maxParticipants`,  
`status` ∈ {`UPCOMING`, `ONGOING`, `COMPLETED`, `CANCELLED`},  
start/end, location/venue, QR fields, poster, gallery, summary, tags, relatedProjectId, createdById.

Related:

- **`eventRegistration`** — user signup; status REGISTERED/APPROVED/REJECTED/CANCELLED; optional preferredTeamId  
- **`eventAttendance`** — check-in; pointsAwarded; scannerUserId  
- **`eventApprovalRequest`** — when event requires approval  
- **`eventQRCode`** — QR payload / scan counts  
- **`eventFeedback`** — rating + comment  
- **`eventDirector`** — directors for an event  
- **`userEventStats`** — aggregates per user×org  

### 5.3 Teams & work

**`team`** — org-scoped; optional `eventId` / `projectId`; purpose, status, visibility.  
**`teamMember`** — membership + invitation status PENDING/ACCEPTED/REJECTED.  
**`teamDirector`** — team leads.  
**`teamTask`** — team tasks (TODO/IN_PROGRESS/REVIEW/COMPLETED, priority, HR documents).  
**`teamTaskAssignment`** — per-person assignment; submit/approve/reject; creditsAwarded; documents.  
**`teamTaskComment`** — discussion on a task.

**`project`** + **`task`** (project tasks) + **`projectDirector`** — project module still in schema/API (admin has a projects list page).

**`resource`** — org resources linkable to project/team.

### 5.4 Points / credits

**`memberCredit`**  
Per `(userId, organizationId)`: `totalCredits`, `creditsJson` ledger, task stats, badges JSON.

Points formula lives in `organization.modulesJson` and is resolved by `lib/points.ts` (e.g. event QR scan, early bonus, task approved).  
`lib/credits.ts` → `updateMemberCredits(...)`.

### 5.5 Club life / social

**`proposal`** (+ comments) — member “ideas” reviewed by HR.  
**`organizationPost`** — club news; approval workflow; likes, views, comments, replies.  
**`notification`** — in-app notifications.  
**`contact`** — club networking book. Members add private contacts; HR manages visibility:
- `PRIVATE` — only adder (+ HR can manage)
- `ORG` — bureau/HR only
- `MEMBERS` — visible to all accepted members of the club  
Legacy flag `isGeneral` stays in sync (`true` when ORG/MEMBERS).  
**`featureAccess`** — HR can delegate feature access to a member.

### 5.6 Collaboration (org-to-org)

**`organizationCollaborationCode`**, **`collaborationRequest`** — collaboration between organizations.

### 5.7 Legacy DISC (exclude from product narrative unless asked)

Still in schema: `question`, `answer`, `result`, `insight`, enums `question_type`, `result_dominantType`.  
**Product decision for reports:** treat as legacy / out of current UX scope.

---

## 6. Important libraries (`lib/`)

| File | Responsibility |
|------|----------------|
| `lib/auth.ts` | NextAuth options, Credentials authorize, JWT/session callbacks, UserRole |
| `lib/request-auth.ts` | `getAuthSession` helper for API routes |
| `lib/db.ts` | Prisma client singleton |
| `lib/membership.ts` | `activateMembership`, `upsertJoinRequest`, `approveMembership`, `rejectMembership`, recruitment form helpers |
| `lib/member-code.ts` | Private member code generation/handling |
| `lib/member-status-db.ts` | Resolve memberStatus for JWT |
| `lib/credits.ts` | Add points to ledger |
| `lib/points.ts` | Resolve points formula from modulesJson |
| `lib/email.ts` | SMTP send helpers (invites, event registration confirmations, HR notices) |
| `lib/notifications.ts` | `dispatchNotification` |
| `lib/hr-session-user.ts` | HR session helpers |
| `lib/director-permissions.ts` | Director permission checks |
| `lib/rate-limit.ts` | Simple rate limiting (e.g. register) |
| `lib/app-url.ts` | Base URL helpers |
| `lib/brand.ts` / `landing-copy.ts` | Brand + landing i18n copy |
| `lib/avatar-data.ts` | Avatar IDs |

---

## 7. Public / marketing surfaces (pages)

| Route | Purpose |
|-------|---------|
| `/` | Landing (cinematic hero, rooms, how-it-works, FAQ); CTAs to clubs & **events** |
| `/organizations` | Public club catalog |
| `/organizations/[id]` | Public club page (+ Join if recruiting open) |
| `/organizations/[id]/join` | Recruitment form join flow |
| `/organizations/join` | Request to create / open a club (feeds admin join-requests) |
| `/events` | Public events list |
| `/events/[id]` | Event detail + register / request access / cancel |
| `/about`, `/contact`, `/privacy`, `/terms` | Static / info |
| `/invite/[token]` | Accept club invite link (sign in / sign up with callback) |
| `/check-in/[eventId]`, `/scan` | QR check-in related |
| `/colors` | Brand colors page (dev/design) |

**i18n:** `lib/i18n` + `landing-copy.ts` (en / fr / ar) for public marketing.

---

## 8. Authentication pages & APIs

### Pages

- `/auth/login`, `/auth/register`, `/auth/forgot-password`, reset/error/logout as configured in NextAuth `pages`

### Register API — `POST /api/auth/register`

- Rate limited  
- Creates user with role **`REGULAR_USER`**, hashed password, avatarId default  
- Does **not** attach an organization  

### Login

- NextAuth Credentials → bcrypt compare → JWT with id, role, organizationId, avatarId, memberStatus  

### Mobile auth

- `POST /api/auth/mobile/login`  
- `GET /api/auth/mobile/me`  

### Other

- `POST /api/auth/change-password`  
- `POST /api/auth/forgot-password`  
- `GET /api/auth/health`  

---

## 9. Dashboard modules by role

### 9.1 SUPERADMIN — `/dashboard/admin`

**Layout:** `components/layout/admin-layout.tsx`, sidebar, top nav (dark admin shell).

**Nav (approx.):** Overview, Club requests, Clubs, Users, All events, Settings.

| Page | Role |
|------|------|
| `/dashboard/admin` | KPIs: orgs, users, pending join requests, events |
| `/dashboard/admin/join-requests` | Approve/reject **new club** applications |
| `/dashboard/admin/organizations` | List clubs |
| `/dashboard/admin/organizations/new` | Create club |
| `/dashboard/admin/organizations/[id]` | Club detail |
| `/dashboard/admin/users` | List users; CTA to assign role |
| `/dashboard/admin/users/new` | Assign role + optional organization (AdminLayout) |
| `/dashboard/admin/events` | Platform-wide events list |
| `/dashboard/admin/projects` | Platform projects list (exists; may be off sidebar) |
| `/dashboard/admin/settings` | Links / settings hub |

**APIs:** `app/api/admin/join-requests/**` (approve/reject with Next.js 15 async `params`).

### 9.2 HR / Bureau — `/dashboard/hr`

**Layout:** `components/layout/hr-layout.tsx` (+ `hr-sidebar.tsx`) — light/white HR shell with brand colors.  
**Org switcher:** `OrgSwitcher` for multi-org.

**Nav groups (current product):**

- Overview: Dashboard, Club news  
- People: Members, Recruiting, Teams, Points, Invite a member  
- Club life: Tasks, Events, Ideas  
- Club: Club profile, Settings  

**Note:** “Write a post” / Story Studio was **removed from nav** (route may still exist at `/dashboard/hr/story-studio`).

| Area | Key routes | Capabilities |
|------|------------|--------------|
| Home | `/dashboard/hr`, `/dashboard/hr/home` | KPIs, growth chart, upcoming events, guide banner |
| Members | `/dashboard/hr/members`, `/members/[id]` | Search; filters All/Active/Needs review/Removed; **Pause / Restore / Remove / Add points**; accept/decline awaiting; contacts; access delegation; teams list; exact join date |
| Invite | `/dashboard/hr/members/invite` | Email invite link (no forced temp account creation in current flow) |
| Points | `/dashboard/hr/members/credits` | Credits overview |
| Recruiting | `/dashboard/hr/recruitment` | Google Forms–style builder; open/closed; invite link; points formula (QR / early / task) |
| Teams | `/dashboard/hr/teams`, `/teams/[id]`, `/teams/[id]/edit` | Add/remove members, make lead, give task, delete task, **unassign one person from a task** |
| Tasks | `/dashboard/hr/tasks`, create, review, `[id]` | Create/review assignments |
| Events | `/dashboard/hr/events`, new, `[id]`, edit, attendance, QR, gallery, feedback | Full event lifecycle |
| Ideas | `/dashboard/hr/proposals` | Review member proposals |
| Posts | `/dashboard/hr/posts/new`, edit | Club news |
| Org / Settings | `/organization`, `/settings` | Profile + notification toggles etc. |
| Contacts | `/dashboard/hr/contacts` | Networking book; set visibility ORG / MEMBERS / PRIVATE |
| Other | orchestrator, groups, collaborators, setup-teams… | Advanced / legacy team tools |

**Member manage API:** `PATCH /api/hr/members/[id]/manage`  
actions: `remove` | `freeze` | `unfreeze` | `add_points`.

**Decision API:** `/api/hr/employees/[id]/decision` — ACCEPTED / REJECTED join.

### 9.3 MEMBER — `/dashboard/member`

**Layout:** `components/layout/member-layout.tsx` — branded member shell; frozen → `/dashboard/member/paused`.

| Page | Purpose |
|------|---------|
| `/dashboard/member` | Home: tasks, invites, events ask-to-join, club points |
| `/dashboard/member/home` | Alternate/home feed area |
| `/dashboard/member/tasks`, `/tasks/[id]` | Assigned work; submit |
| `/dashboard/member/events` | Discover / join org events |
| `/dashboard/member/teams`, `/teams/[id]` | Teams |
| `/dashboard/member/posts` / `feed` | Club news |
| `/dashboard/member/proposals` | Submit ideas |
| `/dashboard/member/profile` | Profile + show private `memberCode` |
| `/dashboard/member/contacts` | Own private contacts + club contacts shared as MEMBERS |
| `/dashboard/member/waiting` | Awaiting HR approval |
| `/dashboard/member/paused` | Access paused by bureau |

### 9.4 REGULAR_USER (no club)

- After login → `/events`  
- Can browse `/organizations`, join forms, register for **PUBLIC** events  
- Member-only / org-only events return clear 403 + join-club link  
- Private events → **Request access** via `/api/events/[id]/requests`  

---

## 10. Critical business workflows

### 10.1 Register + login + dashboard

1. `POST /api/auth/register` → REGULAR_USER  
2. Login via NextAuth credentials  
3. JWT issued  
4. `/dashboard` redirects by role  
5. Middleware enforces path × role × memberStatus  

### 10.2 Join an existing club

1. Public club page → Join (if recruiting open) or invite token `/invite/[token]`  
2. User submits answers → `upsertJoinRequest` → membership `AWAITING_HR`  
3. Possibly redirected to waiting page  
4. HR accepts → `approveMembership` + `activateMembership` (user becomes MEMBER, org active)  
5. HR rejects → `rejectMembership` (may switch to another accepted club if any)  

### 10.3 Invite by email (HR)

1. HR creates invite → token stored (modulesJson / membership inviteToken patterns)  
2. Email link via `lib/email`  
3. Recipient signs in/up → accepts → still may wait for approval depending on flow  

### 10.4 Event registration (public)

1. `POST /api/events/[id]/register`  
2. Auth required  
3. Visibility checks  
4. Capacity / cancelled checks  
5. Create `eventRegistration` (+ optional `eventApprovalRequest`)  
6. Soft email to user + HR notice + in-app notification  

### 10.5 Task lifecycle (points)

1. HR creates `teamTask` with `assignedUserIds`  
2. Member submits (`PUT` assignment action `submit`)  
3. HR approves → `resolvePointsFormula` + `updateMemberCredits`  
4. HR can DELETE whole task or DELETE single assignment (unassign)  

### 10.6 Event attendance / QR

1. HR generates QR for event  
2. Member / scanner check-in  
3. Attendance row + optional points (formula: scan + early window bonus)  

### 10.7 Platform club creation request

1. Public fills `/organizations/join`  
2. Creates `organizationJoinRequest`  
3. SUPERADMIN approves/rejects via admin APIs (creates org on approve)  

---

## 11. API map (major groups)

There are **~200** `route.ts` files under `app/api`. Grouped by concern:

| Prefix | Purpose |
|--------|---------|
| `/api/auth/*` | Register, password, mobile login, health |
| `/api/users/*` | List/update users, invite, role, avatar, deactivate |
| `/api/organizations/*` | CRUD-ish org, profile, recruitment, posts |
| `/api/memberships/*` | Memberships, invite token accept, switch active org |
| `/api/events/*` | Events, register, requests, registrations, attendance, feedback, QR-related |
| `/api/teams/*` | Teams, members, directors, tasks, assignments, comments, invitations, groups |
| `/api/projects/*` | Projects + directors |
| `/api/tasks/*` | Project tasks |
| `/api/proposals/*` | Ideas + status + comments + accept |
| `/api/posts/*` | Club posts, likes, comments, views, approve |
| `/api/members/*` | Member credits, tasks, dashboard-stats |
| `/api/dashboard/member/*` | Member home data: events, profile-status, onboarding |
| `/api/hr/*` | HR dashboard-stats, member manage, export, employees decision, story-studio |
| `/api/admin/*` | Join-request approve/reject |
| `/api/notifications` | List/mark notifications |
| `/api/contacts`, `/api/delegation` | Networking contacts (PRIVATE/ORG/MEMBERS) & feature access |
| `/api/collaborations` | Org collaboration |
| `/api/public/catalog` | Public catalog |
| `/api/public/assistant/chat` | Home Ask Tafsula chatbot (Gemini, grounded) |
| `/api/mobile/*` | Mobile home/members |
| `/api/profiles/*` | Profiles & certificates |
| `/api/skills/*` | Skills |
| `/api/resources/*` | Resources |
| `/api/analytics` | Analytics aggregates |

---

## 12. UX / brand conventions (for report “réalisation”)

- Brand colors: pomegranate red, jasmine cream, night/tile greens (`#203b36`, `#1F5C57`, etc.)  
- Fonts: **Figtree** (UI), **Fraunces** (display)  
- HR dashboard: light white shell after product polish  
- Admin: darker shell  
- Member: cream/brand public-adjacent aesthetic  
- Copy style: short clear button labels (“Approve request”, “Pause member”, “Add points”, “Browse events”)  
- Recruiting UI intentionally similar to Google Forms (tabs Form / Share / Points)  

---

## 13. What was explicitly removed or de-emphasized

- **DISC** test filters, Peak DISC Score, DISC analytics on HR home (DB tables may remain).  
- **Write a post / Story Studio** removed from HR navigation (route may still exist).  
- Member list filters **Test done / Test pending** removed → status filters instead.  

---

## 14. Data & demo

Scripts:

- `scripts/seed-test-accounts.js`  
- `scripts/seed-demo-rich.js`  
- `scripts/create-superadmin.js`  

Credentials for local demo may appear in `credentials.md` (if present) — **do not publish secrets in the university PDF**.

---

## 15. UML & Overleaf artifacts already generated

| Path | Content |
|------|---------|
| `docs/uml/*.puml` | PlantUML sources (no DISC) |
| `docs/uml/figures/*.png` | Rendered diagrams |
| `docs/overleaf-rapport/` | Full French LaTeX report + figures |
| `docs/Tafsula_Rapport_Overleaf.zip` | Zip for Overleaf upload |

Diagrams included:

1. Use case  
2. Class — core (identity/clubs)  
3. Class — events  
4. Class — teams/tasks/club life  
5. Sequence — login  
6. Sequence — join club  
7. Sequence — event register  

---

## 16. Suggested university report outline (for the other AI)

1. Introduction & context (youth clubs in Tunisia / fragmentation of tools)  
2. Problem statement & objectives  
3. Related work / existing solutions (brief)  
4. Requirements (functional / non-functional) — extract from §§9–10  
5. Actors & use cases — use `use_case_diagram`  
6. Domain model — use class diagrams  
7. Dynamic design — use sequence diagrams  
8. Technical architecture & stack — §2–3  
9. Implementation highlights — recruiting, multi-org, events visibility, points  
10. Tests / validation approach (manual smoke paths)  
11. Limitations & future work (E2E tests, stronger API authorization audits, mobile app)  
12. Conclusion  
13. Bibliography (Next.js, Prisma, NextAuth, UML, PlantUML)  

---

## 17. Smoke-test checklist (verification paths)

1. Visitor: `/`, `/events`, `/organizations` load.  
2. Register → login as REGULAR_USER → lands on `/events` → register for PUBLIC event.  
3. Request join club → waiting page → HR accept → member dashboard shows org data.  
4. HR: recruit form save; invite link; pause member → member sees paused page; add points → member home points update.  
5. HR teams edit: add/remove member, create task, unassign person, delete task.  
6. SUPERADMIN: join-requests approve/reject; assign role on `/dashboard/admin/users/new`.  
7. Unauthenticated `/dashboard/admin` → redirect login.  

---

## 18. Glossary

| Term | Meaning |
|------|---------|
| Organization / Club | Tenant |
| Bureau / HR | Club managers |
| Membership | User↔Org link with status |
| Active organization | `user.organizationId` |
| modulesJson | Org config blob (recruitment + points) |
| Team task vs project task | `teamTask` (club ops) vs `task` (project module) |
| Credits / Points | Same ledger idea via `memberCredit` |
| Freeze | Pause dashboard access without full remove |

---

## 19. Instruction to the AI writing the university report

When drafting the rapport:

1. Prefer **French** academic tone unless the university requires English.  
2. Cite **real** module/route/model names from this document.  
3. **Do not** present DISC as a current product feature.  
4. Use the PNGs in `docs/uml/figures/` or Overleaf pack for figures.  
5. Distinguish clearly: **public join-request to create a club** (`organizationJoinRequest`) vs **join an existing club** (`organizationMembership`).  
6. State honestly that architecture is a **modular monolith** (Next.js), not microservices.  
7. Fill student/university/supervisor placeholders from the student — they are not in the codebase.

---

*End of platform documentation. Generated from the Tafsula codebase for academic reuse.*
