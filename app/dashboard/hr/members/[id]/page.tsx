"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { HRLayout } from "../../../../../components/layout/hr-layout"
import { Card, CardContent, CardHeader, CardTitle } from "../../../../../components/ui/card"
import { Button } from "../../../../../components/ui/button"
import { Badge } from "../../../../../components/ui/badge"
import { Input } from "../../../../../components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../../components/ui/tabs"
import { UserAvatar } from "../../../../../components/user-avatar"
import {
  ArrowLeft,
  User,
  Mail,
  Calendar,
  Clock,
  Users,
  Shield,
  Contact,
  ExternalLink,
  ClipboardList,
  Briefcase,
  Phone,
  Building2,
  Star,
  Snowflake,
  Trash2,
  Plus,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

interface MemberDetailsProps {
  params: Promise<{ id: string }>
}

function statusLabel(status?: string | null) {
  switch (status) {
    case "REJECTED":
      return { label: "Removed", cls: "bg-rose-50 text-rose-700 border-rose-200" }
    case "AWAITING_HR":
      return { label: "Needs review", cls: "bg-amber-50 text-amber-800 border-amber-200" }
    case "TEST_PENDING":
      return { label: "Invited", cls: "bg-slate-100 text-slate-700 border-slate-200" }
    default:
      return { label: "Active", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" }
  }
}

export default function MemberDetailsPage({ params }: MemberDetailsProps) {
  const resolvedParams = use(params)
  const router = useRouter()
  const { data: session } = useSession()
  const [member, setMember] = useState<any>(null)
  const [contacts, setContacts] = useState<any[]>([])
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([])
  const [points, setPoints] = useState(0)
  const [frozen, setFrozen] = useState(false)
  const [featureAccess, setFeatureAccess] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [importingContacts, setImportingContacts] = useState(false)
  const [delegating, setDelegating] = useState<string | null>(null)
  const [deciding, setDeciding] = useState<"ACCEPTED" | "REJECTED" | null>(null)
  const [pointAmount, setPointAmount] = useState("")
  const [pointReason, setPointReason] = useState("")
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchAll()
  }, [resolvedParams.id])

  const fetchAll = async () => {
    try {
      setLoading(true)
      const [empRes, contactsRes, delegationRes, creditsRes, freezeRes, teamsRes] = await Promise.all([
        fetch(`/api/users?userId=${resolvedParams.id}`),
        fetch(`/api/contacts?addedById=${resolvedParams.id}`),
        fetch(`/api/delegation?userId=${resolvedParams.id}`),
        fetch(`/api/members/credits?userId=${resolvedParams.id}`),
        fetch(`/api/hr/members/${resolvedParams.id}/manage`),
        fetch(`/api/teams?organizationId=${session?.user?.organizationId}`),
      ])

      if (empRes.ok) {
        const empData = await empRes.json()
        setMember(Array.isArray(empData) ? empData[0] : empData)
      }
      if (contactsRes.ok) {
        const contactsData = await contactsRes.json()
        setContacts(contactsData.contacts || [])
      }
      if (delegationRes.ok) {
        const delData = await delegationRes.json()
        setFeatureAccess(delData.accesses || [])
      }
      if (creditsRes.ok) {
        const creditsData = await creditsRes.json()
        const row = (creditsData.credits || [])[0]
        setPoints(row?.totalCredits ?? 0)
      }
      if (freezeRes.ok) {
        const freezeData = await freezeRes.json()
        setFrozen(Boolean(freezeData.frozen))
      }
      if (teamsRes.ok) {
        const teamsData = await teamsRes.json()
        const allTeams = Array.isArray(teamsData) ? teamsData : teamsData.teams || []
        const memberTeams = allTeams.filter((t: any) =>
          t.members?.some((m: any) => m.userId === resolvedParams.id),
        )
        setTeams(memberTeams.map((t: any) => ({ id: t.id, name: t.name })))
      }
    } catch {
      setError("Failed to load member data")
    } finally {
      setLoading(false)
    }
  }

  const manageMember = async (action: string, extra?: Record<string, unknown>) => {
    setActionLoading(action)
    try {
      const res = await fetch(`/api/hr/members/${resolvedParams.id}/manage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      })
      if (!res.ok) throw new Error("fail")
      if (action === "remove") {
        toast.success("Member removed from club")
        router.push("/dashboard/hr/members")
        return
      }
      if (action === "freeze") {
        setFrozen(true)
        toast.success("Member paused — they cannot use the dashboard")
      }
      if (action === "unfreeze") {
        setFrozen(false)
        toast.success("Member access restored")
      }
      if (action === "add_points") {
        toast.success("Points added")
        setPointAmount("")
        setPointReason("")
        fetchAll()
      }
    } catch {
      toast.error("That action could not be completed")
    } finally {
      setActionLoading(null)
    }
  }

  const handleDecision = async (decision: "ACCEPTED" | "REJECTED") => {
    setDeciding(decision)
    try {
      const res = await fetch(`/api/hr/employees/${resolvedParams.id}/decision`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      })
      if (res.ok) await fetchAll()
    } finally {
      setDeciding(null)
    }
  }

  const handleImportContacts = async () => {
    if (selectedContacts.length === 0) return
    setImportingContacts(true)
    try {
      const res = await fetch("/api/contacts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactIds: selectedContacts }),
      })
      if (res.ok) {
        setContacts(
          contacts.map((c) =>
            selectedContacts.includes(c.id) ? { ...c, isGeneral: true } : c,
          ),
        )
        setSelectedContacts([])
        toast.success("Contacts added to club list")
      }
    } catch {
      toast.error("Could not import contacts")
    } finally {
      setImportingContacts(false)
    }
  }

  const handleToggleDelegation = async (feature: string) => {
    setDelegating(feature)
    const existing = featureAccess.find((a) => a.feature === feature)
    try {
      if (existing) {
        await fetch(`/api/delegation?userId=${resolvedParams.id}&feature=${feature}`, {
          method: "DELETE",
        })
        setFeatureAccess(featureAccess.filter((a) => a.feature !== feature))
      } else {
        const res = await fetch("/api/delegation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: resolvedParams.id, feature }),
        })
        if (res.ok) {
          const data = await res.json()
          setFeatureAccess([...featureAccess, data.access])
        }
      }
    } finally {
      setDelegating(null)
    }
  }

  if (loading) {
    return (
      <HRLayout orgName={session?.user?.name || "Organization"}>
        <div className="flex justify-center items-center py-24">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#203b36]/15 border-t-[#203b36]" />
        </div>
      </HRLayout>
    )
  }

  if (error || !member) {
    return (
      <HRLayout orgName={session?.user?.name || "Organization"}>
        <Button variant="ghost" onClick={() => router.back()} className="gap-2 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to members
        </Button>
        <Card className="border-rose-200 bg-rose-50">
          <CardContent className="py-8 text-center text-rose-700">
            {error || "Member not found"}
          </CardContent>
        </Card>
      </HRLayout>
    )
  }

  const pill = statusLabel(member.memberStatus)
  const features = ["EVENTS", "TASKS", "TEAMS", "PROPOSALS"]
  const joinedAt = member.createdAt
    ? format(new Date(member.createdAt), "MMMM d, yyyy 'at' h:mm a")
    : "—"

  return (
    <HRLayout orgName={session?.user?.name || "Organization"}>
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="gap-2 text-[#737c74] hover:text-[#1e302d]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to members
        </Button>

        <div className="rounded-2xl border border-[#e7e5dc] bg-gradient-to-br from-[#203b36] to-[#2d5148] p-6 md:p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <UserAvatar avatarId={member.avatarId} name={member.name} size="lg" />
            <div className="flex-1 min-w-0">
              <h1
                className="text-2xl md:text-3xl font-semibold"
                style={{ fontFamily: "Fraunces, serif" }}
              >
                {member.name}
              </h1>
              <p className="text-white/70 mt-1 flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 shrink-0" /> {member.email}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Badge className="bg-white/10 text-white border-white/20">{member.role}</Badge>
                <Badge className={`border ${pill.cls}`}>{pill.label}</Badge>
                {frozen && (
                  <Badge className="bg-sky-500/20 text-sky-100 border-sky-400/30">Paused</Badge>
                )}
                <Badge className="bg-white/10 text-white/80 border-white/20">
                  <Calendar className="w-3 h-3 mr-1" />
                  Joined {joinedAt}
                </Badge>
              </div>
            </div>

            {member.memberStatus === "AWAITING_HR" && (
              <div className="flex gap-2">
                <Button
                  onClick={() => handleDecision("ACCEPTED")}
                  disabled={!!deciding}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {deciding === "ACCEPTED" ? "Accepting…" : "Accept member"}
                </Button>
                <Button
                  onClick={() => handleDecision("REJECTED")}
                  disabled={!!deciding}
                  variant="destructive"
                >
                  {deciding === "REJECTED" ? "Declining…" : "Decline"}
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-[#e7e5dc]">
            <CardContent className="p-5 text-center">
              <Star className="w-8 h-8 text-[#c4e46a] mx-auto mb-2" />
              <p className="text-2xl font-semibold text-[#1e302d]" style={{ fontFamily: "Fraunces, serif" }}>
                {points}
              </p>
              <p className="text-xs text-[#737c74]">Club points</p>
            </CardContent>
          </Card>
          <Card className="border-[#e7e5dc]">
            <CardContent className="p-5 text-center">
              <Users className="w-8 h-8 text-[#1F5C57] mx-auto mb-2" />
              <p className="text-2xl font-semibold text-[#1e302d]" style={{ fontFamily: "Fraunces, serif" }}>
                {teams.length}
              </p>
              <p className="text-xs text-[#737c74]">Teams</p>
            </CardContent>
          </Card>
          <Card className="border-[#e7e5dc]">
            <CardContent className="p-5 text-center">
              <Contact className="w-8 h-8 text-pomegranate mx-auto mb-2" />
              <p className="text-2xl font-semibold text-[#1e302d]" style={{ fontFamily: "Fraunces, serif" }}>
                {contacts.length}
              </p>
              <p className="text-xs text-[#737c74]">Contacts added</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-[#e7e5dc]">
          <CardHeader>
            <CardTitle className="text-base text-[#1e302d]">Member actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="border-[#deddd3]"
                disabled={!!actionLoading}
                onClick={() =>
                  manageMember(frozen ? "unfreeze" : "freeze")
                }
              >
                <Snowflake className="w-4 h-4 mr-2" />
                {actionLoading === "freeze" || actionLoading === "unfreeze"
                  ? "Saving…"
                  : frozen
                    ? "Restore access"
                    : "Pause member"}
              </Button>
              <Button
                variant="outline"
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
                disabled={!!actionLoading}
                onClick={() => {
                  if (window.confirm(`Remove ${member.name} from your club?`)) {
                    manageMember("remove")
                  }
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove member
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                type="number"
                min={1}
                placeholder="Points to add"
                value={pointAmount}
                onChange={(e) => setPointAmount(e.target.value)}
                className="border-[#deddd3] max-w-[160px]"
              />
              <Input
                placeholder="Reason (optional)"
                value={pointReason}
                onChange={(e) => setPointReason(e.target.value)}
                className="border-[#deddd3] flex-1"
              />
              <Button
                className="hr-on-dark bg-[#203b36] text-white hover:bg-[#2d5148]"
                disabled={!pointAmount || !!actionLoading}
                onClick={() =>
                  manageMember("add_points", {
                    amount: Number(pointAmount),
                    reason: pointReason,
                  })
                }
              >
                <Plus className="w-4 h-4 mr-2" />
                Add points
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-[#f5f4ef] rounded-xl p-1">
            <TabsTrigger value="overview" className="rounded-lg text-xs sm:text-sm">
              Overview
            </TabsTrigger>
            <TabsTrigger value="contacts" className="rounded-lg text-xs sm:text-sm">
              Contacts
            </TabsTrigger>
            <TabsTrigger value="delegation" className="rounded-lg text-xs sm:text-sm">
              Access
            </TabsTrigger>
            <TabsTrigger value="activity" className="rounded-lg text-xs sm:text-sm">
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-4">
            <Card className="border-[#e7e5dc]">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-[#1e302d]">
                  <User className="w-5 h-5 text-[#1F5C57]" /> Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
                <DetailRow label="Email" value={member.email} />
                <DetailRow label="Role" value={member.role} />
                <DetailRow label="Status" value={pill.label} />
                <DetailRow label="Join date" value={joinedAt} />
                <DetailRow label="Club points" value={String(points)} />
              </CardContent>
            </Card>
            <Card className="border-[#e7e5dc]">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-[#1e302d]">
                  <Users className="w-5 h-5 text-[#1F5C57]" /> Teams
                </CardTitle>
              </CardHeader>
              <CardContent>
                {teams.length === 0 ? (
                  <p className="text-sm text-[#737c74] py-4 text-center">
                    Not on any teams yet. Add them from Teams.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {teams.map((t) => (
                      <li key={t.id}>
                        <a
                          href={`/dashboard/hr/teams/${t.id}/edit`}
                          className="text-sm font-medium text-[#1F5C57] hover:underline"
                        >
                          {t.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contacts" className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#737c74]">{contacts.length} contacts from this member</p>
              {selectedContacts.length > 0 && (
                <Button
                  onClick={handleImportContacts}
                  disabled={importingContacts}
                  className="hr-on-dark bg-pomegranate text-white hover:bg-pomegranate/90"
                  size="sm"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Add {selectedContacts.length} to club list
                </Button>
              )}
            </div>
            {contacts.length === 0 ? (
              <Card className="border-[#e7e5dc]">
                <CardContent className="py-12 text-center text-[#737c74]">
                  No contacts yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {contacts.map((contact: any) => (
                  <Card
                    key={contact.id}
                    className={`border shadow-sm cursor-pointer ${
                      selectedContacts.includes(contact.id)
                        ? "border-[#1F5C57]/40 bg-jasmine/30"
                        : "border-[#e7e5dc]"
                    }`}
                    onClick={() => {
                      if (contact.isGeneral) return
                      setSelectedContacts((prev) =>
                        prev.includes(contact.id)
                          ? prev.filter((id) => id !== contact.id)
                          : [...prev, contact.id],
                      )
                    }}
                  >
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-sm text-[#1e302d]">{contact.name}</h4>
                      {contact.email && (
                        <p className="text-xs text-[#737c74] flex items-center gap-1 mt-1">
                          <Mail className="w-3 h-3" />
                          {contact.email}
                        </p>
                      )}
                      {contact.phone && (
                        <p className="text-xs text-[#737c74] flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {contact.phone}
                        </p>
                      )}
                      {contact.organization && (
                        <p className="text-xs text-[#737c74] flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {contact.organization}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="delegation" className="mt-6 space-y-4">
            <p className="text-sm text-[#737c74]">
              Let this member help manage parts of the club dashboard.
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {features.map((feature) => {
                const hasAccess = featureAccess.some((a) => a.feature === feature)
                return (
                  <Card
                    key={feature}
                    className={`border ${hasAccess ? "border-emerald-200 bg-emerald-50/30" : "border-[#e7e5dc]"}`}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {feature === "EVENTS" && <Calendar className="w-5 h-5 text-[#1F5C57]" />}
                        {feature === "TASKS" && <ClipboardList className="w-5 h-5 text-[#1F5C57]" />}
                        {feature === "TEAMS" && <Users className="w-5 h-5 text-[#1F5C57]" />}
                        {feature === "PROPOSALS" && <Briefcase className="w-5 h-5 text-[#1F5C57]" />}
                        <div>
                          <h4 className="font-semibold text-sm capitalize text-[#1e302d]">
                            {feature.toLowerCase()}
                          </h4>
                          <p className="text-xs text-[#737c74]">
                            {hasAccess ? "Access on" : "Access off"}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleDelegation(feature)}
                        disabled={delegating === feature}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          hasAccess ? "bg-emerald-500" : "bg-[#deddd3]"
                        }`}
                        aria-label={`Toggle ${feature} access`}
                      >
                        <span
                          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                            hasAccess ? "left-6" : "left-0.5"
                          }`}
                        />
                      </button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="mt-6">
            <Card className="border-[#e7e5dc]">
              <CardContent className="py-10 text-center">
                <Clock className="w-10 h-10 mx-auto mb-3 text-[#cfcfc4]" />
                <p className="text-sm font-medium text-[#1e302d]">No recent activity yet</p>
                <p className="text-xs text-[#737c74] mt-1">
                  Task updates and event check-ins will show here when available.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 max-w-md mx-auto text-left">
                  <div className="rounded-xl border border-[#eeebe3] bg-[#fbfaf7] p-3">
                    <p className="text-xs text-[#8b938a]">Contacts added</p>
                    <p className="text-lg font-semibold text-[#1e302d]">{contacts.length}</p>
                  </div>
                  <div className="rounded-xl border border-[#eeebe3] bg-[#fbfaf7] p-3">
                    <p className="text-xs text-[#8b938a]">Delegated features</p>
                    <p className="text-lg font-semibold text-[#1e302d]">{featureAccess.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </HRLayout>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#eeebe3] bg-[#fbfaf7] px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8b938a]">{label}</p>
      <p className="mt-0.5 font-medium text-[#1e302d]">{value}</p>
    </div>
  )
}