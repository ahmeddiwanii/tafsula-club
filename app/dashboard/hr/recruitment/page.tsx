"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Plus,
  Trash2,
  Copy,
  Link2,
  Check,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Type,
  AlignLeft,
  Mail,
  Phone,
  List,
  Eye,
  Pencil,
  Share2,
  Coins,
  ToggleLeft,
} from "lucide-react"

import { HRLayout } from "@/components/layout/hr-layout"
import { PageTour } from "@/components/dashboard/page-tour"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { RecruitmentField, RecruitmentForm } from "@/lib/membership"
import type { PointsFormula } from "@/lib/points"
import { DEFAULT_POINTS_FORMULA } from "@/lib/points"

type Tab = "form" | "share" | "points"

const QUESTION_TYPES: {
  type: RecruitmentField["type"]
  label: string
  hint: string
  icon: typeof Type
}[] = [
  { type: "text", label: "Short answer", hint: "One line", icon: Type },
  { type: "textarea", label: "Paragraph", hint: "Long text", icon: AlignLeft },
  { type: "email", label: "Email", hint: "Email address", icon: Mail },
  { type: "tel", label: "Phone", hint: "Phone number", icon: Phone },
  { type: "select", label: "Multiple choice", hint: "Pick one option", icon: List },
]

function newField(type: RecruitmentField["type"] = "textarea"): RecruitmentField {
  return {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    type,
    required: false,
    options: type === "select" ? ["Option 1", "Option 2"] : undefined,
  }
}

export default function HRRecruitmentPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const orgId = session?.user?.organizationId

  const [tab, setTab] = useState<Tab>("form")
  const [preview, setPreview] = useState(false)
  const [selected, setSelected] = useState<number | null>(0)
  const [showTypeMenu, setShowTypeMenu] = useState(false)
  const [form, setForm] = useState<RecruitmentForm>({
    isOpen: false,
    title: "Join our club",
    description: "",
    fields: [],
  })
  const [points, setPoints] = useState<PointsFormula>(DEFAULT_POINTS_FORMULA)
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && orgId) load()
  }, [status, orgId])

  const load = async () => {
    try {
      const res = await fetch(`/api/organizations/${orgId}/recruitment`)
      if (!res.ok) throw new Error("fail")
      const data = await res.json()
      if (data.form) {
        setForm(data.form)
        setSelected(data.form.fields?.length ? 0 : null)
      }
      if (data.pointsFormula) setPoints(data.pointsFormula)
    } catch {
      toast.error("Could not load settings")
    } finally {
      setLoading(false)
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      const cleaned: RecruitmentForm = {
        ...form,
        fields: form.fields.map((f) => ({
          ...f,
          label: f.label.trim() || "Untitled question",
          options:
            f.type === "select"
              ? (f.options || []).map((o) => o.trim()).filter(Boolean)
              : undefined,
        })),
      }
      const res = await fetch(`/api/organizations/${orgId}/recruitment`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: cleaned, pointsFormula: points }),
      })
      if (!res.ok) throw new Error("fail")
      setForm(cleaned)
      toast.success("Saved")
    } catch {
      toast.error("Could not save")
    } finally {
      setSaving(false)
    }
  }

  const createInvite = async () => {
    try {
      const res = await fetch("/api/memberships/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "fail")
      setInviteUrl(data.url)
      await navigator.clipboard.writeText(data.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast.success("Invite link copied")
    } catch {
      toast.error("Could not create invite link")
    }
  }

  const updateField = (index: number, patch: Partial<RecruitmentField>) => {
    setForm((prev) => ({
      ...prev,
      fields: prev.fields.map((f, i) => (i === index ? { ...f, ...patch } : f)),
    }))
  }

  const addField = (type: RecruitmentField["type"]) => {
    const field = newField(type)
    setForm((prev) => ({ ...prev, fields: [...prev.fields, field] }))
    setSelected(form.fields.length)
    setShowTypeMenu(false)
    setPreview(false)
  }

  const moveField = (index: number, dir: -1 | 1) => {
    const next = index + dir
    if (next < 0 || next >= form.fields.length) return
    setForm((prev) => {
      const fields = [...prev.fields]
      const [item] = fields.splice(index, 1)
      fields.splice(next, 0, item)
      return { ...prev, fields }
    })
    setSelected(next)
  }

  const removeField = (index: number) => {
    setForm((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }))
    setSelected((s) => {
      if (s === null) return null
      if (form.fields.length <= 1) return null
      if (s >= form.fields.length - 1) return Math.max(0, s - 1)
      return s
    })
  }

  if (loading || status === "loading") {
    return (
      <HRLayout>
        <div className="flex justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-pomegranate/20 border-t-pomegranate" />
        </div>
      </HRLayout>
    )
  }

  const tabs: { id: Tab; label: string; icon: typeof Pencil }[] = [
    { id: "form", label: "Join form", icon: Pencil },
    { id: "share", label: "Share", icon: Share2 },
    { id: "points", label: "Points", icon: Coins },
  ]

  return (
    <HRLayout>
      <PageTour
        storageKey="tafsula_tour_hr_recruitment_v2"
        steps={[
          {
            target: "recruit-tabs",
            title: "Three simple parts",
            body: "Build your join form, share a link, then set points for events and tasks.",
          },
          {
            target: "recruit-builder",
            title: "Build like Google Forms",
            body: "Click a question to edit it. Add short answers, paragraphs, or choices.",
          },
        ]}
      />

      <div className="mx-auto max-w-3xl space-y-6 pb-28">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className="text-3xl font-semibold tracking-tight text-soot"
              style={{ fontFamily: "Fraunces, serif" }}
            >
              Recruiting
            </h1>
            <p className="mt-1 text-sm text-soot/55">
              Build a join form, share a link, and set how members earn points.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div
              data-tour="recruit-toggle"
              className="flex items-center gap-3 rounded-full border border-soot/10 bg-white px-4 py-2"
            >
              <ToggleLeft className={`h-4 w-4 ${form.isOpen ? "text-tile" : "text-soot/35"}`} />
              <div className="text-left">
                <p className="text-xs font-semibold text-soot">
                  {form.isOpen ? "Open for joins" : "Closed"}
                </p>
                <p className="text-[11px] text-soot/45">Public Join button</p>
              </div>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isOpen: !f.isOpen }))}
                className={`relative h-7 w-12 rounded-full transition ${
                  form.isOpen ? "bg-tile" : "bg-soot/20"
                }`}
                aria-pressed={form.isOpen}
                aria-label="Toggle recruiting open"
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                    form.isOpen ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          data-tour="recruit-tabs"
          className="flex gap-1 rounded-2xl border border-soot/10 bg-jasmine/50 p-1"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                tab === id
                  ? "bg-white text-soot shadow-sm"
                  : "text-soot/50 hover:text-soot"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* FORM TAB — Google Forms style */}
        {tab === "form" && (
          <div data-tour="recruit-builder" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-soot/50">
                {preview ? "Preview — how people will see your form" : "Edit your questions"}
              </p>
              <button
                type="button"
                onClick={() => setPreview((p) => !p)}
                className="inline-flex items-center gap-2 rounded-full border border-soot/10 bg-white px-3 py-1.5 text-sm font-medium text-soot hover:bg-jasmine"
              >
                {preview ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {preview ? "Edit" : "Preview"}
              </button>
            </div>

            {/* Title card */}
            <div className="overflow-hidden rounded-2xl border border-soot/10 bg-white shadow-sm">
              <div className="h-2.5 bg-pomegranate" />
              <div className="space-y-3 p-5 sm:p-6">
                {preview ? (
                  <>
                    <h2 className="text-2xl font-semibold text-soot">{form.title || "Untitled form"}</h2>
                    {form.description ? (
                      <p className="text-sm leading-relaxed text-soot/60">{form.description}</p>
                    ) : null}
                    {!form.isOpen ? (
                      <p className="rounded-xl bg-saffron/15 px-3 py-2 text-sm text-soot/70">
                        Recruiting is closed — turn it on above so people can join.
                      </p>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Input
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Form title"
                      className="h-12 border-0 border-b border-soot/10 bg-transparent px-0 text-2xl font-semibold text-soot shadow-none focus-visible:ring-0"
                    />
                    <Textarea
                      value={form.description || ""}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Form description (optional)"
                      rows={2}
                      className="resize-none border-0 border-b border-soot/10 bg-transparent px-0 text-sm text-soot/70 shadow-none focus-visible:ring-0"
                    />
                  </>
                )}
              </div>
            </div>

            {/* Questions */}
            {form.fields.map((field, index) => {
              const active = !preview && selected === index
              const TypeIcon =
                QUESTION_TYPES.find((t) => t.type === field.type)?.icon || Type

              if (preview) {
                return (
                  <div
                    key={field.id}
                    className="rounded-2xl border border-soot/10 bg-white p-5 shadow-sm sm:p-6"
                  >
                    <p className="text-base font-medium text-soot">
                      {field.label || "Untitled question"}
                      {field.required ? <span className="ml-1 text-pomegranate">*</span> : null}
                    </p>
                    <div className="mt-3">
                      {field.type === "textarea" ? (
                        <div className="min-h-[80px] rounded-xl border border-soot/10 bg-jasmine/40 px-3 py-2 text-sm text-soot/35">
                          Your answer
                        </div>
                      ) : field.type === "select" ? (
                        <div className="space-y-2">
                          {(field.options || []).map((opt) => (
                            <label
                              key={opt}
                              className="flex items-center gap-2 text-sm text-soot/70"
                            >
                              <span className="h-4 w-4 rounded-full border border-soot/25" />
                              {opt}
                            </label>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-soot/10 bg-jasmine/40 px-3 py-2.5 text-sm text-soot/35">
                          {field.type === "email"
                            ? "name@email.com"
                            : field.type === "tel"
                              ? "Phone number"
                              : "Your answer"}
                        </div>
                      )}
                    </div>
                  </div>
                )
              }

              return (
                <div
                  key={field.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelected(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelected(index)
                  }}
                  className={`relative overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                    active ? "border-pomegranate/40 ring-2 ring-pomegranate/15" : "border-soot/10"
                  }`}
                >
                  {active ? <div className="absolute inset-y-0 left-0 w-1.5 bg-pomegranate" /> : null}
                  <div className="space-y-4 p-5 pl-6 sm:p-6 sm:pl-7">
                    <div className="flex items-start gap-3">
                      <GripVertical className="mt-3 h-4 w-4 shrink-0 text-soot/25" />
                      <div className="min-w-0 flex-1 space-y-3">
                        <Input
                          value={field.label}
                          onChange={(e) => updateField(index, { label: e.target.value })}
                          placeholder="Question"
                          className="h-11 border-soot/10 bg-jasmine/30 text-base font-medium text-soot"
                          onClick={(e) => e.stopPropagation()}
                        />
                        {active ? (
                          <>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="inline-flex items-center gap-2 rounded-xl border border-soot/10 bg-white px-3 py-2 text-sm text-soot">
                                <TypeIcon className="h-4 w-4 text-soot/45" />
                                <select
                                  value={field.type}
                                  onChange={(e) => {
                                    const type = e.target.value as RecruitmentField["type"]
                                    updateField(index, {
                                      type,
                                      options:
                                        type === "select"
                                          ? field.options?.length
                                            ? field.options
                                            : ["Option 1", "Option 2"]
                                          : undefined,
                                    })
                                  }}
                                  className="bg-transparent outline-none"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {QUESTION_TYPES.map((t) => (
                                    <option key={t.type} value={t.type}>
                                      {t.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <label
                                className="ml-auto flex items-center gap-2 text-sm text-soot/70"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(field.required)}
                                  onChange={(e) =>
                                    updateField(index, { required: e.target.checked })
                                  }
                                  className="rounded border-soot/30"
                                />
                                Required
                              </label>
                            </div>

                            {field.type === "select" ? (
                              <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                                <p className="text-xs font-medium text-soot/45">
                                  Choices (one per line)
                                </p>
                                <Textarea
                                  value={(field.options || []).join("\n")}
                                  onChange={(e) =>
                                    updateField(index, {
                                      options: e.target.value
                                        .split("\n")
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    })
                                  }
                                  rows={4}
                                  placeholder={"Option 1\nOption 2\nOption 3"}
                                  className="resize-none border-soot/10 bg-jasmine/30 font-mono text-sm"
                                />
                              </div>
                            ) : (
                              <div className="rounded-xl border border-dashed border-soot/15 px-3 py-2.5 text-sm text-soot/35">
                                {field.type === "textarea"
                                  ? "Long answer box"
                                  : field.type === "email"
                                    ? "Email field"
                                    : field.type === "tel"
                                      ? "Phone field"
                                      : "Short answer box"}
                              </div>
                            )}

                            <div
                              className="flex items-center justify-between border-t border-soot/10 pt-3"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => moveField(index, -1)}
                                  className="rounded-lg p-2 text-soot/40 hover:bg-jasmine hover:text-soot"
                                  aria-label="Move up"
                                >
                                  <ChevronUp className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveField(index, 1)}
                                  className="rounded-lg p-2 text-soot/40 hover:bg-jasmine hover:text-soot"
                                  aria-label="Move down"
                                >
                                  <ChevronDown className="h-4 w-4" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeField(index)}
                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-4 w-4" /> Remove
                              </button>
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-soot/40">
                            {QUESTION_TYPES.find((t) => t.type === field.type)?.label}
                            {field.required ? " · Required" : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {!preview && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowTypeMenu((v) => !v)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-soot/15 bg-white py-4 text-sm font-semibold text-soot transition hover:border-pomegranate/40 hover:bg-jasmine/40"
                >
                  <Plus className="h-4 w-4" /> Add question
                </button>
                {showTypeMenu ? (
                  <div className="absolute left-0 right-0 z-20 mt-2 grid gap-2 rounded-2xl border border-soot/10 bg-white p-3 shadow-xl sm:grid-cols-2">
                    {QUESTION_TYPES.map((t) => (
                      <button
                        key={t.type}
                        type="button"
                        onClick={() => addField(t.type)}
                        className="flex items-start gap-3 rounded-xl border border-soot/10 px-3 py-3 text-left transition hover:border-pomegranate/30 hover:bg-jasmine/40"
                      >
                        <span className="mt-0.5 rounded-lg bg-pomegranate/10 p-2 text-pomegranate">
                          <t.icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-soot">{t.label}</span>
                          <span className="block text-xs text-soot/45">{t.hint}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}

        {/* SHARE TAB */}
        {tab === "share" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-soot/10 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-soot">Invite link</h2>
              <p className="mt-1 text-sm leading-relaxed text-soot/55">
                Send this link by WhatsApp, email, or anywhere. People sign in or create an account,
                then wait for your approval. After that, they use <b>Organizations</b> in the top bar
                to switch clubs.
              </p>
              <Button
                type="button"
                onClick={createInvite}
                className="hr-on-dark mt-5 h-11 rounded-full bg-pomegranate text-jasmine hover:bg-pomegranate/90"
              >
                <Link2 className="mr-2 h-4 w-4" /> Create & copy invite link
              </Button>
              {inviteUrl ? (
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <code className="flex-1 truncate rounded-xl border border-soot/10 bg-jasmine/50 px-3 py-2.5 text-xs text-soot">
                    {inviteUrl}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(inviteUrl)
                      setCopied(true)
                      setTimeout(() => setCopied(false), 2000)
                      toast.success("Copied")
                    }}
                    className="h-10 shrink-0 rounded-full border-soot/15"
                  >
                    {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-soot/10 bg-jasmine/40 p-5 text-sm text-soot/70">
              <p className="font-semibold text-soot">Also available</p>
              <p className="mt-1">
                Invite by email from{" "}
                <a href="/dashboard/hr/members/invite" className="font-medium text-pomegranate underline">
                  Invite a member
                </a>
                . And when recruiting is <b>Open</b>, people can join from your public club page.
              </p>
            </div>
          </div>
        )}

        {/* POINTS TAB */}
        {tab === "points" && (
          <div data-tour="recruit-points" className="space-y-4 rounded-2xl border border-soot/10 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold text-soot">Points</h2>
              <p className="mt-1 text-sm text-soot/55">
                How many points members earn when they check in at events or finish a task.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["attendanceScan", "Points for scanning event QR", "When they check in"],
                  ["earlyBonus", "Early check-in bonus", "Extra if they arrive early"],
                  ["earlyWindowMinutes", "Early window (minutes)", "Minutes after start that count as early"],
                  ["taskApproved", "Points when a task is approved", "After you approve their work"],
                ] as const
              ).map(([key, label, hint]) => (
                <div key={key} className="space-y-1.5 rounded-xl border border-soot/10 bg-jasmine/30 p-4">
                  <label className="text-sm font-semibold text-soot">{label}</label>
                  <p className="text-xs text-soot/45">{hint}</p>
                  <Input
                    type="number"
                    min={0}
                    value={points[key]}
                    onChange={(e) =>
                      setPoints((p) => ({ ...p, [key]: Number(e.target.value) || 0 }))
                    }
                    className="mt-2 h-11 border-soot/10 bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky save */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-soot/10 bg-white/95 backdrop-blur md:left-[264px]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <p className="hidden text-sm text-soot/45 sm:block">
            Changes apply after you save.
          </p>
          <Button
            onClick={save}
            disabled={saving}
            className="hr-on-dark h-11 w-full rounded-full bg-pomegranate px-8 font-semibold text-jasmine hover:bg-pomegranate/90 sm:w-auto"
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </HRLayout>
  )
}
