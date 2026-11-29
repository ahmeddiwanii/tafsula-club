"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import MemberLayout from "@/components/layout/member-layout"
import { GuideBanner } from "@/components/dashboard/guide-banner"
import {
  MemberButton,
  MemberChip,
  MemberEmpty,
  MemberLoading,
  MemberPageHeader,
  MemberPanel,
  MemberSectionTitle,
  MemberStat,
  friendlyStatus,
  priorityTone,
} from "@/components/member/ui"
import { Calendar, Check, ChevronRight, Clock, MapPin, Users, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { format } from "date-fns"

interface TeamInvitation {
  id: string
  team: { id: string; name: string; purpose?: string }
}

interface TaskAssignment {
  id: string
  task: {
    id: string
    title: string
    description?: string
    priority: string
    dueDate?: string
    team?: {
      id: string
      name: string
      event?: { id: string; title: string; startAt: string; location?: string | null } | null
      project?: { id: string; title: string; status?: string | null } | null
    } | null
  }
}

interface EventDiscovery {
  id: string
  title: string
  startAt: string
  location?: string
  type: string
  isRegistered?: boolean
}

type DirectorshipKind = "project" | "event" | "team"

interface DirectorshipItem {
  kind: DirectorshipKind
  role: string
  createdAt: string
  project?: { id: string; title: string; description?: string | null; status?: string | null } | null
  event?: {
    id: string
    title: string
    description?: string | null
    status?: string | null
    startAt?: string | null
    location?: string | null
  } | null
  team?: { id: string; name: string; purpose?: string | null; status?: string | null } | null
}

export default function MemberDashboard() {
  const router = useRouter()
  const { data: session } = useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"

  const [loading, setLoading] = useState(true)
  const [invitations, setInvitations] = useState<TeamInvitation[]>([])
  const [tasks, setTasks] = useState<TaskAssignment[]>([])
  const [events, setEvents] = useState<EventDiscovery[]>([])
  const [directorships, setDirectorships] = useState<DirectorshipItem[]>([])
  const [organization, setOrganization] = useState<{ name?: string } | null>(null)
  const [clubPoints, setClubPoints] = useState(0)
  const [processing, setProcessing] = useState<string | null>(null)
  const [selectedDirectorship, setSelectedDirectorship] = useState<DirectorshipItem | null>(null)

  const loadHome = async () => {
    try {
      const [invRes, taskRes, eventRes, profileRes, dirRes] = await Promise.all([
        fetch("/api/dashboard/member/invitations"),
        fetch("/api/dashboard/member/tasks"),
        fetch("/api/dashboard/member/events"),
        fetch("/api/dashboard/member/profile-status"),
        fetch("/api/directors/me"),
      ])

      const [invData, taskData, eventData, profileData, dirData] = await Promise.all([
        invRes.json(),
        taskRes.json(),
        eventRes.json(),
        profileRes.json(),
        dirRes.json(),
      ])

      setInvitations(invData.invitations || [])
      setTasks(taskData.assignments || [])
      setEvents(eventData.events || [])
      setOrganization(profileData.organization)
      setClubPoints(Number(profileData.totalCredits) || 0)
      setDirectorships([
        ...(dirData.projects || []).map((d: any) => ({
          kind: "project" as const,
          role: d.role,
          createdAt: d.createdAt,
          project: d.project,
        })),
        ...(dirData.events || []).map((d: any) => ({
          kind: "event" as const,
          role: d.role,
          createdAt: d.createdAt,
          event: d.event,
        })),
        ...(dirData.teams || []).map((d: any) => ({
          kind: "team" as const,
          role: d.role,
          createdAt: d.createdAt,
          team: d.team,
        })),
      ])
    } catch {
      toast.error("Could not load your home page")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHome()
  }, [])

  const handleInvitationResponse = async (id: string, status: "ACCEPTED" | "REJECTED") => {
    setProcessing(id)
    try {
      const res = await fetch("/api/teams/invitations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId: id, status }),
      })
      if (res.ok) {
        toast.success(status === "ACCEPTED" ? "You joined the team" : "Invite declined")
        loadHome()
      }
    } finally {
      setProcessing(null)
    }
  }

  const handleTaskResponse = async (id: string, status: "ACCEPTED" | "REJECTED") => {
    setProcessing(id)
    try {
      const res = await fetch("/api/teams/tasks/assignments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId: id, status }),
      })
      if (res.ok) {
        toast.success(status === "ACCEPTED" ? "Task accepted" : "Task declined")
        loadHome()
      }
    } finally {
      setProcessing(null)
    }
  }

  const handleEventRequest = async (eventId: string) => {
    setProcessing(eventId)
    try {
      const res = await fetch(`/api/events/${eventId}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "I would like to join this event." }),
      })
      if (res.ok) {
        toast.success("Request sent")
        loadHome()
      }
    } finally {
      setProcessing(null)
    }
  }

  if (loading) {
    return (
      <MemberLayout>
        <MemberLoading />
      </MemberLayout>
    )
  }

  const needsAction = invitations.length > 0 || tasks.length > 0

  return (
    <MemberLayout>
      <div className="space-y-8 pb-16">
        <GuideBanner
          storageKey="tafsula_member_checklist_v3"
          title="Your first steps"
          body="Join an event, check team invites, open your tasks, then finish your profile."
          steps={[
            {
              id: "events",
              label: "See events",
              href: "/dashboard/member/events",
              done: events.some((e) => e.isRegistered),
            },
            {
              id: "teams",
              label: "Check team invites",
              href: "/dashboard/member/teams",
              done: invitations.length === 0,
            },
            {
              id: "tasks",
              label: "Open your tasks",
              href: "/dashboard/member/tasks",
              done: tasks.length === 0,
            },
            { id: "profile", label: "Finish your profile", href: "/dashboard/member/profile" },
          ]}
        />

        <MemberPageHeader
          title={`Hi ${firstName}`}
          subtitle={
            organization?.name
              ? `Here’s what’s next in ${organization.name}.`
              : "Here’s what’s next for you today."
          }
          action={<MemberButton href="/dashboard/member/events">Find an event</MemberButton>}
        />

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <MemberStat label="Club points" value={clubPoints} />
          <MemberStat label="Open tasks" value={tasks.length} />
          <MemberStat label="Team invites" value={invitations.length} />
          <MemberStat label="Events" value={events.length} />
        </div>

        {needsAction ? (
          <section>
            <MemberSectionTitle title="Needs your reply" />
            <div className="grid gap-4 md:grid-cols-2">
              {invitations.map((inv) => (
                <MemberPanel key={inv.id} className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <MemberChip tone="wait">Team invite</MemberChip>
                      <h3 className="mt-3 text-xl font-semibold text-jasmine">{inv.team.name}</h3>
                      <p className="mt-1 text-sm text-jasmine/50">
                        You’ve been invited to join this team.
                      </p>
                    </div>
                    <Users className="h-5 w-5 shrink-0 text-jasmine/30" />
                  </div>
                  <div className="mt-auto flex flex-col gap-2 sm:flex-row">
                    <MemberButton
                      className="w-full sm:flex-1"
                      disabled={processing === inv.id}
                      onClick={() => handleInvitationResponse(inv.id, "ACCEPTED")}
                    >
                      Accept
                    </MemberButton>
                    <MemberButton
                      variant="ghost"
                      className="w-full sm:w-auto"
                      disabled={processing === inv.id}
                      onClick={() => handleInvitationResponse(inv.id, "REJECTED")}
                    >
                      Decline
                    </MemberButton>
                  </div>
                </MemberPanel>
              ))}

              {tasks.map((t) => (
                <MemberPanel key={t.id} className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <MemberChip tone="ok">New task</MemberChip>
                        <MemberChip tone={priorityTone(t.task.priority)}>
                          {friendlyStatus(t.task.priority)}
                        </MemberChip>
                      </div>
                      <h3 className="mt-3 text-xl font-semibold text-jasmine">{t.task.title}</h3>
                      <p className="mt-1 text-sm text-jasmine/50">
                        Due{" "}
                        {t.task.dueDate
                          ? format(new Date(t.task.dueDate), "MMM d, yyyy")
                          : "soon"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-col gap-2 sm:flex-row">
                    <MemberButton
                      variant="secondary"
                      className="w-full sm:w-auto"
                      onClick={() => router.push(`/dashboard/member/tasks/${t.task.id}`)}
                    >
                      Open
                    </MemberButton>
                    <MemberButton
                      className="w-full sm:flex-1"
                      disabled={processing === t.id}
                      onClick={() => handleTaskResponse(t.id, "ACCEPTED")}
                    >
                      Accept
                    </MemberButton>
                    <MemberButton
                      variant="ghost"
                      className="w-full sm:w-auto"
                      disabled={processing === t.id}
                      onClick={() => handleTaskResponse(t.id, "REJECTED")}
                    >
                      Decline
                    </MemberButton>
                  </div>
                </MemberPanel>
              ))}
            </div>
          </section>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <MemberSectionTitle
              title="Events you can join"
              action={
                <MemberButton variant="ghost" href="/dashboard/member/events" className="h-9 px-3 text-sm">
                  See all
                </MemberButton>
              }
            />
            {events.length === 0 ? (
              <MemberEmpty
                title="No events yet"
                body="When your club posts an event, it will show up here."
                action={<MemberButton href="/dashboard/member/events">Browse events</MemberButton>}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {events.slice(0, 4).map((evt) => (
                  <MemberPanel key={evt.id} className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pomegranate/15 text-pomegranate">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <MemberChip>{evt.isRegistered ? "Joined" : "Open"}</MemberChip>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-jasmine">{evt.title}</h3>
                      <div className="mt-2 space-y-1.5 text-sm text-jasmine/45">
                        <p className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5" />
                          {format(new Date(evt.startAt), "MMM d · HH:mm")}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5" />
                          {evt.location || "Place to be announced"}
                        </p>
                      </div>
                    </div>
                    {evt.isRegistered ? (
                      <MemberButton variant="secondary" className="w-full" disabled>
                        <Check className="h-4 w-4" /> You’re in
                      </MemberButton>
                    ) : (
                      <MemberButton
                        variant="secondary"
                        className="w-full"
                        disabled={processing === evt.id}
                        onClick={() => handleEventRequest(evt.id)}
                      >
                        Ask to join
                      </MemberButton>
                    )}
                  </MemberPanel>
                ))}
              </div>
            )}
          </section>

          <aside className="space-y-6 lg:col-span-4">
            <MemberPanel className="space-y-4">
              <div>
                <p className="text-xs text-jasmine/40">Your profile</p>
                <h3 className="mt-1 text-lg font-semibold text-jasmine">Show who you are</h3>
                <p className="mt-2 text-sm leading-relaxed text-jasmine/50">
                  Add a short bio and skills so people in the club know how to work with you.
                </p>
              </div>
              <MemberButton href="/dashboard/member/profile" className="w-full">
                Open profile
              </MemberButton>
            </MemberPanel>

            <MemberPanel className="space-y-4">
              <MemberSectionTitle title="Quick links" />
              <div className="space-y-2">
                {[
                  { href: "/dashboard/member/tasks", label: "My tasks" },
                  { href: "/dashboard/member/teams", label: "My teams" },
                  { href: "/dashboard/member/posts", label: "Club news" },
                  { href: "/dashboard/member/proposals", label: "Share an idea" },
                ].map((link) => (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => router.push(link.href)}
                    className="flex w-full items-center justify-between rounded-xl border border-jasmine/10 bg-jasmine/[0.02] px-4 py-3 text-left text-sm text-jasmine/80 transition hover:border-jasmine/20 hover:bg-jasmine/[0.05]"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-jasmine/35" />
                  </button>
                ))}
              </div>
            </MemberPanel>

            {directorships.length > 0 ? (
              <MemberPanel className="space-y-3">
                <MemberSectionTitle title="You’re leading" />
                {directorships.slice(0, 4).map((d, idx) => {
                  const title =
                    d.kind === "event"
                      ? d.event?.title
                      : d.kind === "project"
                        ? d.project?.title
                        : d.team?.name
                  const kindLabel =
                    d.kind === "event" ? "Event" : d.kind === "project" ? "Project" : "Team"
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDirectorship(d)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-jasmine/10 bg-jasmine/[0.02] px-4 py-3 text-left transition hover:bg-jasmine/[0.05]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-jasmine/40">
                          {kindLabel} · {d.role}
                        </p>
                        <p className="truncate text-sm font-medium text-jasmine">{title || "—"}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-jasmine/30" />
                    </button>
                  )
                })}
              </MemberPanel>
            ) : null}
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {selectedDirectorship ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setSelectedDirectorship(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="w-full max-w-lg rounded-2xl border border-jasmine/10 bg-[#0d0f14] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-jasmine">Lead role</h3>
                  <p className="mt-1 text-sm text-jasmine/45">
                    {selectedDirectorship.kind} · {selectedDirectorship.role}
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-xl border border-jasmine/10 p-2 text-jasmine/50 hover:text-jasmine"
                  onClick={() => setSelectedDirectorship(null)}
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 rounded-2xl border border-jasmine/10 bg-jasmine/[0.03] p-4">
                {selectedDirectorship.kind === "event" && selectedDirectorship.event ? (
                  <div className="space-y-2">
                    <p className="text-base font-semibold text-jasmine">
                      {selectedDirectorship.event.title}
                    </p>
                    {selectedDirectorship.event.startAt ? (
                      <p className="text-sm text-jasmine/50">
                        {format(new Date(selectedDirectorship.event.startAt), "MMM d · HH:mm")}
                        {selectedDirectorship.event.location
                          ? ` · ${selectedDirectorship.event.location}`
                          : ""}
                      </p>
                    ) : null}
                    {selectedDirectorship.event.description ? (
                      <p className="text-sm text-jasmine/65">{selectedDirectorship.event.description}</p>
                    ) : null}
                    <MemberButton
                      variant="secondary"
                      className="mt-2"
                      onClick={() => router.push(`/events/${selectedDirectorship.event!.id}`)}
                    >
                      View event
                    </MemberButton>
                  </div>
                ) : null}

                {selectedDirectorship.kind === "project" && selectedDirectorship.project ? (
                  <div className="space-y-2">
                    <p className="text-base font-semibold text-jasmine">
                      {selectedDirectorship.project.title}
                    </p>
                    {selectedDirectorship.project.description ? (
                      <p className="text-sm text-jasmine/65">
                        {selectedDirectorship.project.description}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {selectedDirectorship.kind === "team" && selectedDirectorship.team ? (
                  <div className="space-y-2">
                    <p className="text-base font-semibold text-jasmine">
                      {selectedDirectorship.team.name}
                    </p>
                    {selectedDirectorship.team.purpose ? (
                      <p className="text-sm text-jasmine/65">{selectedDirectorship.team.purpose}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MemberLayout>
  )
}
