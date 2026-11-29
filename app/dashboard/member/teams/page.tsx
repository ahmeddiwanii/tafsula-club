"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import MemberLayout from "@/components/layout/member-layout"
import {
  MemberButton,
  MemberChip,
  MemberEmpty,
  MemberLoading,
  MemberPageHeader,
  MemberPanel,
  MemberSectionTitle,
  statusTone,
  friendlyStatus,
} from "@/components/member/ui"
import { Calendar, ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"

interface Team {
  id: string
  name: string
  purpose?: string
  description?: string
  status: string
  memberCount: number
  members: {
    status: string
    roleInTeam?: string
    user: { id: string; name: string; avatarId?: number }
  }[]
  directors: { user: { id: string; name: string } }[]
  createdById: string
  event?: { id: string; title: string; directors: { user: { id: string; name: string } }[] }
  project?: { id: string; title: string; status: string }
}

export default function MemberTeamsPage() {
  const { data: session } = useSession()
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [myTeams, setMyTeams] = useState<Team[]>([])
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null)

  useEffect(() => {
    fetchTeams()
  }, [session])

  const fetchTeams = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/teams")
      const data = await res.json()
      setTeams(data.teams || [])
      setMyTeams(data.myTeams || [])
    } catch {
      toast.error("Could not load teams")
    } finally {
      setLoading(false)
    }
  }

  const joinTeam = async (teamId: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/join`, { method: "POST" })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Could not join team")
      }
      toast.success("Request sent. Waiting for approval.")
      await fetchTeams()
    } catch (error: any) {
      toast.error(error.message || "Could not send request")
    }
  }

  const updateTeamStatus = async (teamId: string, status: string) => {
    try {
      const toastId = toast.loading("Updating…")
      const res = await fetch(`/api/teams/${teamId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Could not update")
      toast.success(status === "finished" ? "Team marked as finished" : "Team cancelled", {
        id: toastId,
      })
      fetchTeams()
    } catch {
      toast.error("Could not update. Are you a team lead?")
    }
  }

  const groupTeamsByEvent = (teamList: Team[]) => {
    const groups: Record<string, { event: any; teams: Team[] }> = {}
    const standalone: Team[] = []
    teamList.forEach((t) => {
      if (t.event) {
        if (!groups[t.event.id]) groups[t.event.id] = { event: t.event, teams: [] }
        groups[t.event.id].teams.push(t)
      } else {
        standalone.push(t)
      }
    })
    return { groups: Object.values(groups), standalone }
  }

  const myGrouped = groupTeamsByEvent(myTeams)
  const availableTeams = teams.filter((t) => !myTeams.find((mt) => mt.id === t.id))
  const availableGrouped = groupTeamsByEvent(availableTeams)

  const getMembershipStatus = (team: Team) => {
    if (!session?.user?.id) return "NONE"
    const member = team.members.find((m) => m.user.id === session.user.id)
    return member ? member.status : "NONE"
  }

  const canModifyTeam = (team: Team) => {
    if (!session?.user?.id) return false
    const u = session.user as any
    if (u.role === "SUPERADMIN" || u.role === "HR") return true
    if (team.createdById === u.id) return true
    if (team.directors?.some((d) => d.user.id === u.id)) return true
    if (team.event?.directors?.some((d) => d.user.id === u.id)) return true
    if (team.members?.some((m) => m.user.id === u.id && m.roleInTeam === "LEADER")) return true
    return false
  }

  const TeamCard = ({ team, isAvailable }: { team: Team; isAvailable?: boolean }) => {
    const isPending = getMembershipStatus(team) === "PENDING"
    const canMod = !isAvailable && canModifyTeam(team)
    const accepted = team.members.filter((m) => m.status === "ACCEPTED")

    return (
      <MemberPanel className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-jasmine">{team.name}</h3>
            <div className="mt-2">
              <MemberChip tone={statusTone(team.status === "active" ? "ACCEPTED" : "PENDING")}>
                {team.status === "active"
                  ? "Active"
                  : team.status === "finished"
                    ? "Finished"
                    : friendlyStatus(team.status)}
              </MemberChip>
            </div>
          </div>
          <MemberChip>
            {accepted.length} member{accepted.length === 1 ? "" : "s"}
          </MemberChip>
        </div>

        {team.purpose ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-jasmine/50">{team.purpose}</p>
        ) : null}

        {accepted.length > 0 ? (
          <div>
            <p className="mb-2 text-xs text-jasmine/40">People</p>
            <div className="flex flex-wrap gap-1.5">
              {accepted.slice(0, 5).map((m) => (
                <div
                  key={m.user.id}
                  title={m.user.name}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-jasmine/10 bg-jasmine/[0.04] text-[10px] font-semibold text-jasmine/70"
                >
                  {m.user.name.substring(0, 2).toUpperCase()}
                </div>
              ))}
              {accepted.length > 5 ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-jasmine/10 text-[10px] text-jasmine/40">
                  +{accepted.length - 5}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-auto space-y-2 border-t border-jasmine/10 pt-4">
          {isAvailable ? (
            isPending ? (
              <MemberChip tone="wait" className="w-full justify-center py-2.5">
                Waiting for approval
              </MemberChip>
            ) : (
              <MemberButton className="w-full" onClick={() => joinTeam(team.id)}>
                Ask to join
              </MemberButton>
            )
          ) : (
            <MemberButton href={`/dashboard/member/teams/${team.id}`} className="w-full">
              Open team
            </MemberButton>
          )}

          {canMod ? (
            <div className="flex gap-2">
              {team.status !== "finished" ? (
                <MemberButton
                  variant="secondary"
                  className="h-9 flex-1 text-xs"
                  onClick={() => updateTeamStatus(team.id, "finished")}
                >
                  Finish
                </MemberButton>
              ) : null}
              {team.status !== "canceled" ? (
                <MemberButton
                  variant="ghost"
                  className="h-9 flex-1 text-xs"
                  onClick={() => updateTeamStatus(team.id, "canceled")}
                >
                  Cancel
                </MemberButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </MemberPanel>
    )
  }

  const EventBlock = ({
    eventGroup,
    isAvailable,
  }: {
    eventGroup: { event: any; teams: Team[] }
    isAvailable?: boolean
  }) => {
    const isExpanded = expandedEventId === eventGroup.event.id
    const toggle = () => isAvailable && setExpandedEventId(isExpanded ? null : eventGroup.event.id)

    return (
      <div className="mb-4 overflow-hidden rounded-2xl border border-jasmine/10 bg-jasmine/[0.02]">
        <button
          type="button"
          onClick={toggle}
          className={`flex w-full flex-col gap-3 p-5 text-left sm:flex-row sm:items-center sm:justify-between ${
            isAvailable ? "cursor-pointer hover:bg-jasmine/[0.03]" : "cursor-default"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pomegranate/15 text-pomegranate">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-jasmine/40">Event</p>
              <h3 className="text-lg font-semibold text-jasmine">{eventGroup.event.title}</h3>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MemberChip>
              {eventGroup.teams.length} team{eventGroup.teams.length === 1 ? "" : "s"}
            </MemberChip>
            {isAvailable ? (
              <ChevronDown
                className={`h-5 w-5 text-jasmine/40 transition ${isExpanded ? "rotate-180" : ""}`}
              />
            ) : null}
          </div>
        </button>

        <AnimatePresence>
          {(!isAvailable || isExpanded) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-jasmine/10"
            >
              <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {eventGroup.teams.map((team) => (
                  <TeamCard key={team.id} team={team} isAvailable={isAvailable} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <MemberLayout>
      <div className="space-y-8 pb-16">
        <MemberPageHeader
          title="My teams"
          subtitle="Work with people on events and projects."
        />

        {loading ? (
          <MemberLoading />
        ) : (
          <div className="space-y-10">
            <section>
              <MemberSectionTitle title="Your teams" />
              {myTeams.length === 0 ? (
                <MemberEmpty
                  title="No teams yet"
                  body="When you join a team, it will show up here."
                />
              ) : (
                <div>
                  {myGrouped.groups.map((group) => (
                    <EventBlock key={group.event.id} eventGroup={group} />
                  ))}
                  {myGrouped.standalone.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {myGrouped.standalone.map((t) => (
                        <TeamCard key={t.id} team={t} />
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </section>

            <section>
              <MemberSectionTitle title="Teams you can join" />
              {availableTeams.length === 0 ? (
                <MemberEmpty title="No openings right now" body="Check back later for new teams." />
              ) : (
                <div>
                  {availableGrouped.groups.map((group) => (
                    <EventBlock key={group.event.id} eventGroup={group} isAvailable />
                  ))}
                  {availableGrouped.standalone.length > 0 ? (
                    <>
                      <p className="mb-3 mt-6 text-sm text-jasmine/45">Other teams</p>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {availableGrouped.standalone.map((t) => (
                          <TeamCard key={t.id} team={t} isAvailable />
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </MemberLayout>
  )
}
