"use client"

import { useState, useEffect } from "react"
import MemberLayout from "../../../../components/layout/member-layout"
import { PageTour } from "@/components/dashboard/page-tour"
import { Input } from "../../../../components/ui/input"
import {
  MemberButton,
  MemberChip,
  MemberEmpty,
  MemberPageHeader,
  MemberPanel,
  MemberStat,
  friendlyStatus,
  priorityTone,
  statusTone,
} from "@/components/member/ui"
import { Search, Calendar, Users } from "lucide-react"
import { format } from "date-fns"

interface Task {
  id: string
  title: string
  description?: string
  status: string
  priority: string
  dueDate?: string
  createdAt: string
  assignee?: { id: string; name: string }
  createdBy: { id: string; name: string }
}

export default function MemberTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/tasks?limit=100")
      .then((r) => r.json())
      .then((d) => setTasks(d.tasks || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = tasks.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || t.status === statusFilter
    return matchSearch && matchStatus
  })

  const stats = {
    total: tasks.length,
    open: tasks.filter((t) => t.status === "OPEN" || t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    completed: tasks.filter((t) => t.status === "COMPLETED").length,
  }

  const filters = [
    { key: "OPEN", label: "Open" },
    { key: "IN_PROGRESS", label: "In progress" },
    { key: "COMPLETED", label: "Done" },
    { key: "BLOCKED", label: "Blocked" },
  ]

  return (
    <MemberLayout>
      <PageTour
        storageKey="tafsula_tour_member_tasks_v2"
        steps={[
          {
            target: "member-tasks-stats",
            title: "Your numbers",
            body: "See how many tasks you have, and how many are done.",
          },
          {
            target: "member-tasks-search",
            title: "Find a task",
            body: "Type a word to search, or tap a filter to narrow the list.",
          },
          {
            target: "member-tasks-list",
            title: "Your task list",
            body: "Tap Open to see details and mark your work as done.",
          },
        ]}
      />

      <div className="space-y-6 pb-12">
        <MemberPageHeader
          title="My tasks"
          subtitle="See your work and mark it when you finish."
        />

        <div data-tour="member-tasks-stats" className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MemberStat label="All" value={stats.total} />
          <MemberStat label="Open" value={stats.open} />
          <MemberStat label="In progress" value={stats.inProgress} />
          <MemberStat label="Done" value={stats.completed} />
        </div>

        <MemberPanel>
          <div data-tour="member-tasks-search" className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-jasmine/35" />
              <Input
                placeholder="Search by name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-11 border-jasmine/10 bg-jasmine/[0.04] pl-9 text-jasmine placeholder:text-jasmine/35 focus-visible:ring-pomegranate/40"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatusFilter(statusFilter === f.key ? null : f.key)}
                  className={`rounded-full border px-3.5 py-2 text-sm transition ${
                    statusFilter === f.key
                      ? "border-pomegranate/40 bg-pomegranate/20 text-jasmine"
                      : "border-jasmine/10 bg-jasmine/[0.03] text-jasmine/55 hover:text-jasmine"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div data-tour="member-tasks-list">
            {loading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl border border-jasmine/5 bg-jasmine/[0.03]" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <MemberEmpty
                title="No tasks here"
                body={
                  search
                    ? "Try another search."
                    : "When the bureau gives you work, it will show up here."
                }
              />
            ) : (
              <div className="space-y-3">
                {filtered.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-2xl border border-jasmine/10 bg-jasmine/[0.02] p-4 transition hover:bg-jasmine/[0.04] sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-jasmine">{task.title}</h3>
                          <MemberChip tone={priorityTone(task.priority)}>
                            {friendlyStatus(task.priority)}
                          </MemberChip>
                          <MemberChip tone={statusTone(task.status)}>
                            {friendlyStatus(task.status)}
                          </MemberChip>
                        </div>
                        {task.description ? (
                          <p className="mb-3 line-clamp-2 text-sm text-jasmine/45">{task.description}</p>
                        ) : null}
                        <div className="flex flex-wrap gap-4 text-xs text-jasmine/40">
                          {task.dueDate ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              Due {format(new Date(task.dueDate), "MMM d")}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" />
                            From {task.createdBy.name}
                          </span>
                        </div>
                      </div>
                      <MemberButton
                        href={`/dashboard/member/tasks/${task.id}`}
                        variant="secondary"
                        className="h-10 w-full sm:w-auto"
                      >
                        Open
                      </MemberButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </MemberPanel>
      </div>
    </MemberLayout>
  )
}
