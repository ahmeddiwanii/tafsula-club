"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import MemberLayout from "../../../../components/layout/member-layout"
import { Input } from "../../../../components/ui/input"
import { Textarea } from "../../../../components/ui/textarea"
import {
  MemberButton,
  MemberPageHeader,
  MemberPanel,
  MemberSectionTitle,
} from "@/components/member/ui"
import { Save, Plus, Trash2, Zap, ChevronRight, Copy, Check, KeyRound } from "lucide-react"

type ExperienceItem = {
  company: string
  role: string
  years?: string
  summary?: string
}

export default function MemberProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [headline, setHeadline] = useState("")
  const [bio, setBio] = useState("")
  const [location, setLocation] = useState("")
  const [roleTitle, setRoleTitle] = useState("")
  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    { company: "", role: "", years: "", summary: "" },
  ])
  const [skillsText, setSkillsText] = useState("")
  const [saving, setSaving] = useState(false)
  const [memberCode, setMemberCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && session?.user?.id) fetchProfile()
  }, [status, session])

  const parseExperience = (raw: unknown): ExperienceItem[] => {
    if (!raw) return [{ company: "", role: "", years: "", summary: "" }]
    if (Array.isArray(raw)) {
      const items = raw.map((item: any) => ({
        company: String(item?.company || item?.org || ""),
        role: String(item?.role || item?.title || ""),
        years: String(item?.years || item?.period || ""),
        summary: String(item?.summary || item?.description || ""),
      }))
      return items.length ? items : [{ company: "", role: "", years: "", summary: "" }]
    }
    return [{ company: "", role: "", years: "", summary: "" }]
  }

  const parseSkills = (raw: unknown): string => {
    if (!raw) return ""
    if (Array.isArray(raw)) return raw.map(String).join(", ")
    if (typeof raw === "string") return raw
    if (typeof raw === "object" && raw !== null && Array.isArray((raw as any).skills)) {
      return (raw as any).skills.map(String).join(", ")
    }
    return ""
  }

  const fetchProfile = async () => {
    const res = await fetch(`/api/profiles/${session?.user?.id}`)
    if (!res.ok) return
    const data = await res.json()
    setHeadline(data.profile?.headline || "")
    setBio(data.profile?.bio || "")
    setLocation(data.profile?.location || "")
    setRoleTitle(data.profile?.roleTitle || "")
    setExperiences(parseExperience(data.profile?.experienceJson))
    setSkillsText(parseSkills(data.profile?.skillsJson))
    setMemberCode(data.user?.memberCode || null)
  }

  const copyMemberCode = async () => {
    if (!memberCode) return
    try {
      await navigator.clipboard.writeText(memberCode)
      setCopied(true)
      toast.success("Private ID copied")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Could not copy")
    }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const cleanExperience = experiences
        .map((e) => ({
          company: e.company.trim(),
          role: e.role.trim(),
          years: e.years?.trim() || undefined,
          summary: e.summary?.trim() || undefined,
        }))
        .filter((e) => e.company || e.role)

      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)

      const res = await fetch(`/api/profiles/${session?.user?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          bio,
          location,
          roleTitle,
          experienceJson: cleanExperience,
          skillsJson: skills,
        }),
      })
      if (!res.ok) throw new Error("Could not save")
      toast.success("Profile saved")
      fetchProfile()
    } catch {
      toast.error("Could not save profile")
    } finally {
      setSaving(false)
    }
  }

  const updateExperience = (index: number, key: keyof ExperienceItem, value: string) => {
    setExperiences((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)))
  }

  return (
    <MemberLayout>
      <div className="relative z-10 mx-auto w-full max-w-5xl space-y-6 pb-12">
        <MemberPageHeader
          title="My profile"
          subtitle="Who you are in the club — keep it simple and clear."
          action={
            <MemberButton onClick={saveProfile} disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save profile"}
            </MemberButton>
          }
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <MemberPanel padding="lg">
              <MemberSectionTitle title="Basic info" />
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-jasmine/55">Headline</label>
                    <Input
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="h-11 rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                      placeholder="What you do in one short line"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-jasmine/55">Role title</label>
                    <Input
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      className="h-11 rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                      placeholder="e.g. Volunteer lead"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-jasmine/55">City / location</label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="h-11 rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                    placeholder="City or country"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-jasmine/55">About you</label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={4}
                    className="resize-none rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                    placeholder="A few sentences about you"
                  />
                </div>
              </div>
            </MemberPanel>

            <MemberPanel padding="lg">
              <MemberSectionTitle title="Experience" />
              <p className="mb-6 -mt-2 text-sm text-jasmine/45">
                Add jobs, clubs, or projects — keep it simple.
              </p>

              <div className="space-y-4">
                {experiences.map((item, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-2xl border border-jasmine/10 bg-jasmine/[0.03] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-jasmine/55">Entry {index + 1}</p>
                      {experiences.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExperiences((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/10"
                          aria-label="Remove entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        value={item.company}
                        onChange={(e) => updateExperience(index, "company", e.target.value)}
                        placeholder="Company or club"
                        className="h-11 rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                      />
                      <Input
                        value={item.role}
                        onChange={(e) => updateExperience(index, "role", e.target.value)}
                        placeholder="Your role"
                        className="h-11 rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                      />
                    </div>
                    <Input
                      value={item.years || ""}
                      onChange={(e) => updateExperience(index, "years", e.target.value)}
                      placeholder="When? e.g. 2023 – 2024"
                      className="h-11 rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                    />
                    <Textarea
                      value={item.summary || ""}
                      onChange={(e) => updateExperience(index, "summary", e.target.value)}
                      placeholder="What did you do? (optional)"
                      rows={2}
                      className="resize-none rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                    />
                  </div>
                ))}
                <MemberButton
                  variant="secondary"
                  className="w-full"
                  onClick={() =>
                    setExperiences((prev) => [
                      ...prev,
                      { company: "", role: "", years: "", summary: "" },
                    ])
                  }
                >
                  <Plus className="h-4 w-4" /> Add another experience
                </MemberButton>
              </div>

              <div className="mt-8 space-y-2 border-t border-jasmine/10 pt-6">
                <label className="text-xs font-medium text-jasmine/55">Skills</label>
                <p className="text-sm text-jasmine/40">
                  Type skills separated by commas. Example: design, public speaking, Excel
                </p>
                <Textarea
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  rows={3}
                  className="resize-none rounded-xl border-jasmine/10 bg-jasmine/[0.04] text-jasmine"
                  placeholder="design, public speaking, Excel"
                />
              </div>
            </MemberPanel>
          </div>

          <div className="space-y-6">
            <MemberPanel className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pomegranate/15 text-pomegranate">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-jasmine">Your private ID</h4>
                  <p className="mt-1 text-xs leading-relaxed text-jasmine/45">
                    Only you can see this. Use it on an invite link when another club asks you to join — so you stay the same account.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <code className="flex-1 truncate rounded-xl border border-jasmine/10 bg-jasmine/[0.04] px-3 py-2.5 font-mono text-sm tracking-wide text-jasmine">
                      {memberCode || "Loading…"}
                    </code>
                    <MemberButton
                      variant="secondary"
                      className="h-10 shrink-0 px-3"
                      onClick={copyMemberCode}
                      disabled={!memberCode}
                      aria-label="Copy private ID"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </MemberButton>
                  </div>
                </div>
              </div>
            </MemberPanel>

            <MemberPanel>
              <a href="/auth/forgot-password" className="group flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-jasmine/[0.05]">
                    <Zap className="h-4 w-4 text-jasmine/40 group-hover:text-saffron" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-jasmine">Password</h4>
                    <p className="text-xs text-jasmine/40">Reset via email</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-jasmine/30" />
              </a>
            </MemberPanel>
          </div>
        </div>
      </div>
    </MemberLayout>
  )
}
