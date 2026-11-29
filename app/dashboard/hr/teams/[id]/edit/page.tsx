"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { HRLayout } from "@/components/layout/hr-layout"
import {
  ArrowLeft,
  Users,
  Search,
  Shield,
  Target,
  Trash2,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface Resource {
  id: string
  name: string
  email: string
  role: string
  avatarId: number
}

interface TeamMember {
  id: string
  teamId: string
  userId: string
  user: Resource
}

interface TeamDirector {
  id: string
  userId: string
  user: { id: string; name: string }
}

interface TeamTask {
  id: string
  title: string
  status: string
  priority: string
  assignments: { id: string; userId: string; user: { name: string } }[]
}

interface Team {
  id: string
  name: string
  purpose?: string
  status: string
  eventId?: string
  members: TeamMember[]
  directors: TeamDirector[]
  tasks: TeamTask[]
}

export default function TeamEditPage() {
  const router = useRouter()
  const { id: teamId } = useParams()
  const { data: session } = useSession()

  const [team, setTeam] = useState<Team | null>(null)
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [saving, setSaving] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({ name: "", purpose: "", status: "" })
  const [showAssignModal, setShowAssignModal] = useState<{
    userId: string
    userName: string
  } | null>(null)
  const [taskForm, setTaskForm] = useState({ title: "", description: "", priority: "MEDIUM" })
  const [creatingTask, setCreatingTask] = useState(false)

  useEffect(() => {
    if (teamId) fetchData()
  }, [teamId, session?.user?.organizationId])

  const fetchData = async () => {
    try {
      const [teamRes, usersRes] = await Promise.all([
        fetch(`/api/teams/${teamId}`),
        fetch(`/api/users?organizationId=${session?.user.organizationId}`),
      ])
      const teamData = await teamRes.json()
      const usersData = await usersRes.json()
      setTeam(teamData)
      setResources(Array.isArray(usersData) ? usersData : [])
      setFormData({
        name: teamData.name,
        purpose: teamData.purpose || "",
        status: teamData.status,
      })
    } catch {
      toast.error("Could not load team")
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateTeam = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/teams/${teamId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        toast.success("Team details saved")
        setEditMode(false)
        fetchData()
      } else {
        toast.error("Could not save team")
      }
    } catch {
      toast.error("Could not save team")
    } finally {
      setSaving(false)
    }
  }

  const handleAssignMember = async (userId: string) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })
      if (res.ok) {
        toast.success("Member added to team")
        fetchData()
      } else toast.error("Could not add member")
    } catch {
      toast.error("Could not add member")
    }
  }

  const handleRemoveMember = async (userId: string, name: string) => {
    if (!window.confirm(`Remove ${name} from this team?`)) return
    try {
      const res = await fetch(`/api/teams/${teamId}/members/${userId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Member removed from team")
        fetchData()
      } else toast.error("Could not remove member")
    } catch {
      toast.error("Could not remove member")
    }
  }

  const handleToggleDirector = async (userId: string, isCurrentlyDirector: boolean) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/directors`, {
        method: isCurrentlyDirector ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })
      if (res.ok) {
        toast.success(isCurrentlyDirector ? "Team lead removed" : "Set as team lead")
        fetchData()
      } else toast.error("Could not update team lead")
    } catch {
      toast.error("Could not update team lead")
    }
  }

  const handleRemoveTask = async (taskId: string, title: string) => {
    if (!window.confirm(`Delete task “${title}”? Everyone assigned to it will lose it.`)) return
    try {
      const res = await fetch(`/api/teams/tasks/${taskId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Task deleted")
        fetchData()
      } else toast.error("Could not delete task")
    } catch {
      toast.error("Could not delete task")
    }
  }

  const handleUnassign = async (assignmentId: string, personName: string, taskTitle: string) => {
    if (!window.confirm(`Unassign ${personName} from “${taskTitle}”?`)) return
    try {
      const res = await fetch(`/api/teams/tasks/assignment/${assignmentId}`, { method: "DELETE" })
      if (res.ok) {
        toast.success(`${personName} removed from task`)
        fetchData()
      } else toast.error("Could not unassign")
    } catch {
      toast.error("Could not unassign")
    }
  }

  const handleCreateTask = async () => {
    if (!showAssignModal) return
    setCreatingTask(true)
    try {
      const res = await fetch("/api/teams/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...taskForm,
          teamId,
          assignedUserIds: [showAssignModal.userId],
        }),
      })
      if (res.ok) {
        toast.success(`Task given to ${showAssignModal.userName.split(" ")[0]}`)
        setShowAssignModal(null)
        setTaskForm({ title: "", description: "", priority: "MEDIUM" })
        fetchData()
      } else toast.error("Could not create task")
    } catch {
      toast.error("Could not create task")
    } finally {
      setCreatingTask(false)
    }
  }

  const filteredResources = resources.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading || !team) {
    return (
      <HRLayout orgName="Loading…">
        <div className="flex h-[50vh] items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#203b36]/15 border-t-[#203b36]" />
        </div>
      </HRLayout>
    )
  }

  return (
    <HRLayout orgName={session?.user.name || "Organization"}>
      <div className="mx-auto max-w-6xl space-y-8 pb-16">
        <div>
          <Button
            variant="ghost"
            onClick={() => router.push("/dashboard/hr/teams")}
            className="-ml-2 mb-4 text-[#737c74] hover:text-[#1e302d]"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to teams
          </Button>

          <div className="rounded-2xl border border-[#e7e5dc] bg-white p-6 md:p-8">
            {!editMode ? (
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h1
                    className="text-3xl font-semibold text-[#1e302d] md:text-4xl"
                    style={{ fontFamily: "Fraunces, serif" }}
                  >
                    {team.name}
                  </h1>
                  <p className="mt-2 text-sm text-[#737c74]">
                    {team.purpose || "No purpose set yet"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge className="border border-[#deddd3] bg-[#f5f4ef] text-[#1e302d] capitalize">
                      {team.status || "active"}
                    </Badge>
                    {team.eventId && (
                      <Badge className="border border-[#1F5C57]/20 bg-[#1F5C57]/10 text-[#1F5C57]">
                        Linked to an event
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="border-[#deddd3]"
                  onClick={() => setEditMode(true)}
                >
                  Edit team details
                </Button>
              </div>
            ) : (
              <div className="max-w-xl space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#737c74]">Team name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="border-[#deddd3]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#737c74]">Purpose</label>
                  <Input
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    className="border-[#deddd3]"
                    placeholder="What this team is for"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button
                    onClick={handleUpdateTeam}
                    disabled={saving}
                    className="hr-on-dark bg-[#203b36] text-white hover:bg-[#2d5148]"
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </Button>
                  <Button variant="ghost" onClick={() => setEditMode(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Available people */}
          <section className="lg:col-span-4 rounded-2xl border border-[#e7e5dc] bg-white overflow-hidden flex flex-col min-h-[420px]">
            <div className="border-b border-[#e7e5dc] p-5">
              <h2 className="text-lg font-semibold text-[#1e302d]" style={{ fontFamily: "Fraunces, serif" }}>
                Club members
              </h2>
              <p className="mt-1 text-xs text-[#737c74]">Add people to this team</p>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737c74]" />
                <input
                  type="text"
                  placeholder="Search by name or email"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#deddd3] bg-[#f5f4ef] pl-10 pr-3 text-sm text-[#1e302d] outline-none focus:border-[#1F5C57]"
                />
              </div>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {filteredResources.map((res) => {
                const isOnTeam = team.members.some((m) => m.userId === res.id)
                return (
                  <div
                    key={res.id}
                    className={`flex items-center justify-between rounded-xl border border-[#e7e5dc] px-3 py-2.5 ${
                      isOnTeam ? "bg-[#f5f4ef] opacity-60" : "bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#1e302d]">{res.name}</p>
                      <p className="truncate text-[11px] text-[#737c74]">{res.role}</p>
                    </div>
                    {!isOnTeam ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 shrink-0 border-[#deddd3] text-xs"
                        onClick={() => handleAssignMember(res.id)}
                      >
                        <UserPlus className="mr-1 h-3.5 w-3.5" />
                        Add
                      </Button>
                    ) : (
                      <span className="text-[11px] font-medium text-[#1F5C57]">On team</span>
                    )}
                  </div>
                )
              })}
              {filteredResources.length === 0 && (
                <p className="py-10 text-center text-xs text-[#737c74]">No people match your search</p>
              )}
            </div>
          </section>

          {/* Team roster */}
          <section className="lg:col-span-8 rounded-2xl border border-[#e7e5dc] bg-white p-5 md:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#1e302d]" style={{ fontFamily: "Fraunces, serif" }}>
                  Team roster
                </h2>
                <p className="mt-1 text-xs text-[#737c74]">
                  {team.members.length} member{team.members.length === 1 ? "" : "s"}
                </p>
              </div>
              <Users className="h-5 w-5 text-[#1F5C57]" />
            </div>

            {team.members.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#deddd3] py-16 text-center">
                <UserPlus className="mx-auto mb-3 h-8 w-8 text-[#deddd3]" />
                <p className="text-sm text-[#737c74]">No one on this team yet</p>
                <p className="mt-1 text-xs text-[#a0a59e]">Use Add on the left to bring someone in</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {team.members.map((member) => {
                  const isDirector = team.directors.some((d) => d.userId === member.userId)
                  return (
                    <div
                      key={member.id}
                      className={`rounded-2xl border p-4 ${
                        isDirector
                          ? "border-[#1F5C57]/30 bg-[#1F5C57]/[0.04]"
                          : "border-[#e7e5dc] bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`hr-on-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white ${
                              isDirector ? "bg-pomegranate" : "bg-[#203b36]"
                            }`}
                          >
                            {member.user.name[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#1e302d]">
                              {member.user.name}
                            </p>
                            <p className="text-[11px] text-[#737c74]">
                              {isDirector ? "Team lead" : "Member"}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 border-[#deddd3] text-xs"
                          onClick={() =>
                            setShowAssignModal({
                              userId: member.userId,
                              userName: member.user.name,
                            })
                          }
                        >
                          <Target className="mr-1 h-3.5 w-3.5" />
                          Give task
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className={`h-8 text-xs ${
                            isDirector
                              ? "border-[#1F5C57]/30 text-[#1F5C57]"
                              : "border-[#deddd3]"
                          }`}
                          onClick={() => handleToggleDirector(member.userId, isDirector)}
                        >
                          <Shield className="mr-1 h-3.5 w-3.5" />
                          {isDirector ? "Remove lead" : "Make lead"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                          onClick={() => handleRemoveMember(member.userId, member.user.name)}
                        >
                          <UserMinus className="mr-1 h-3.5 w-3.5" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* Tasks */}
        <section className="rounded-2xl border border-[#e7e5dc] bg-white p-5 md:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl border border-[#1F5C57]/20 bg-[#1F5C57]/10 p-2 text-[#1F5C57]">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#1e302d]" style={{ fontFamily: "Fraunces, serif" }}>
                Team tasks
              </h2>
              <p className="text-xs text-[#737c74]">
                Delete a whole task, or unassign one person from it
              </p>
            </div>
          </div>

          {team.tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#deddd3] py-12 text-center text-sm text-[#737c74]">
              No tasks yet. Use <span className="font-medium text-[#1e302d]">Give task</span> on a
              roster card.
            </div>
          ) : (
            <div className="space-y-3">
              {team.tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[#e7e5dc] bg-[#faf9f5] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#1e302d]">{task.title}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Badge
                          className={`border text-[10px] ${
                            task.priority === "HIGH" || task.priority === "URGENT"
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-[#deddd3] bg-white text-[#737c74]"
                          }`}
                        >
                          {task.priority}
                        </Badge>
                        <span className="text-[11px] uppercase tracking-wide text-[#a0a59e]">
                          {task.status}
                        </span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                      onClick={() => handleRemoveTask(task.id, task.title)}
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      Delete task
                    </Button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {task.assignments.length === 0 ? (
                      <p className="text-xs text-[#737c74]">No one assigned</p>
                    ) : (
                      task.assignments.map((as) => (
                        <div
                          key={as.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#deddd3] bg-white py-1 pl-2.5 pr-1 text-xs text-[#1e302d]"
                        >
                          {as.user.name}
                          <button
                            type="button"
                            title={`Unassign ${as.user.name}`}
                            onClick={() => handleUnassign(as.id, as.user.name, task.title)}
                            className="rounded-full p-1 text-[#737c74] hover:bg-rose-50 hover:text-rose-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {showAssignModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-[#1e302d]/50 backdrop-blur-sm"
            aria-label="Close"
            onClick={() => setShowAssignModal(null)}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-[#e7e5dc] bg-white p-6 shadow-xl">
            <h3
              className="text-xl font-semibold text-[#1e302d]"
              style={{ fontFamily: "Fraunces, serif" }}
            >
              Give a task
            </h3>
            <p className="mt-1 text-sm text-[#737c74]">To {showAssignModal.userName}</p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#737c74]">Task title</label>
                <Input
                  placeholder="e.g. Prepare welcome pack"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="border-[#deddd3]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#737c74]">Details</label>
                <Input
                  placeholder="Short instructions"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="border-[#deddd3]"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-[#737c74]">Priority</label>
                <div className="grid grid-cols-3 gap-2">
                  {["LOW", "MEDIUM", "HIGH"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setTaskForm({ ...taskForm, priority: p })}
                      className={`h-10 rounded-xl text-xs font-semibold border transition-colors ${
                        taskForm.priority === p
                          ? "hr-on-dark border-[#203b36] bg-[#203b36] text-white"
                          : "border-[#deddd3] bg-white text-[#737c74] hover:border-[#203b36]/40"
                      }`}
                    >
                      {p === "LOW" ? "Low" : p === "MEDIUM" ? "Medium" : "High"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="ghost" className="flex-1" onClick={() => setShowAssignModal(null)}>
                  Cancel
                </Button>
                <Button
                  className="hr-on-dark flex-1 bg-[#203b36] text-white hover:bg-[#2d5148]"
                  disabled={creatingTask || !taskForm.title.trim()}
                  onClick={handleCreateTask}
                >
                  {creatingTask ? "Creating…" : "Create task"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </HRLayout>
  )
}
