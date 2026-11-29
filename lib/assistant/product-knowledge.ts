/** Static product knowledge for the public home assistant (never invent beyond this + live DB). */

export const PRODUCT_KNOWLEDGE = `
Tafsula is a club operating system for youth organizations (Tunisia-first).
Visitors use it to discover clubs (organizations), public events, register for events, join clubs, and request to create a new club on the platform.

## Roles (simplified for visitors)
- REGULAR_USER: person with an account, not yet in a club bureau as HR.
- MEMBER: accepted member of a club.
- HR: club bureau / organizers.
- SUPERADMIN: platform admin.

## How to create a personal account
1. Go to /auth/register
2. Create an account (email + password)
3. Sign in at /auth/login
Without an account you can browse public clubs and public events, but joining a club or registering for many events requires login.

## How to find clubs / organizations
- Public catalog: /organizations
- Club detail: /organizations/[id]
Only clubs with a public profile appear in the public directory.

## How to join an existing club
1. Open /organizations and pick a club (or open /organizations/[id])
2. Use Join → /organizations/[id]/join
3. You must be signed in
4. Complete the club's recruitment form if present
5. Submit → your request waits for bureau (HR) approval (status AWAITING_HR)
6. After acceptance you become a MEMBER and can use the member dashboard

## How to create / list a new organization (club) on Tafsula
1. Go to /organizations/join ("I run a club" / open a house)
2. Submit a platform request (organizationJoinRequest)
3. A SUPERADMIN must approve
4. After approval the club exists and HR can invite members and publish events
Do NOT claim that creating a club is instant or automatic.

## Events
- Public list: /events
- Event detail: /events/[id]
- Visibility:
  - PUBLIC: visible to everyone; registration rules still apply
  - ORG_ONLY: listed in some public catalogs but may require belonging to that org / joining first
  - MEMBERS_ONLY / PRIVATE: not for anonymous browsing as open public nights
- Register: on the event page, signed-in users POST /api/events/[id]/register
- If registration is blocked for org-only events, the UI may point to join the organization first
- Times: use startAt / endAt from live data (ISO → human local time). Never invent a date.

## Participation
- Register for an event on its page after login
- Join a club to access member features (tasks, teams, points, ideas, club feed)
- Check-in / QR attendance is for in-person events managed by the bureau — visitors mainly need register + show up

## Networking contacts (signed-in club feature)
- Members can add private contacts under /dashboard/member/contacts
- HR manages the club contact book at /dashboard/hr/contacts
- Visibility: PRIVATE (adder), ORG (bureau only), MEMBERS (all club members)
- This is NOT the public /contact page (legal/contact form)

## Useful links to suggest
- /events — browse events
- /organizations — browse clubs
- /organizations/join — request to create a club
- /auth/register — create account
- /auth/login — sign in
- /about — about Tafsula
- /contact — contact

## Language
Answer in the visitor's language (en / fr / ar). Keep answers concise, warm, and practical.
`.trim()
