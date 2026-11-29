"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { UserRole } from "@/lib/auth"
import { AdminLayout } from "@/components/layout/admin-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle2, ArrowLeft, Search } from "lucide-react"

const ROLE_OPTIONS = [
  { value: "REGULAR_USER", label: "Public user", needsOrg: false },
  { value: "MEMBER", label: "Club member", needsOrg: true },
  { value: "HR", label: "Bureau (HR)", needsOrg: true },
  { value: "SUPERADMIN", label: "Platform admin", needsOrg: false },
] as const

export default function NewUserPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [users, setUsers] = useState<any[]>([])
  const [organizations, setOrganizations] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [selectedRole, setSelectedRole] = useState<string>("")
  const [selectedOrganizationId, setSelectedOrganizationId] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [loadingOrgs, setLoadingOrgs] = useState(true)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login")
    if (status === "authenticated" && session.user.role === "SUPERADMIN") {
      void load()
    }
  }, [status, router, session])

  const load = async () => {
    try {
      const [usersRes, orgsRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/organizations"),
      ])
      if (usersRes.ok) setUsers(await usersRes.json())
      if (orgsRes.ok) setOrganizations(await orgsRes.json())
    } catch {
      setError("Could not load users. Try again.")
    } finally {
      setLoadingOrgs(false)
    }
  }

  const selectedUser = users.find((u) => u.id === selectedUserId)
  const roleMeta = ROLE_OPTIONS.find((r) => r.value === selectedRole)
  const filtered = users.filter((u) => {
    const q = search.toLowerCase()
    return !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
  })

  const handleSelect = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    setSelectedUserId(userId)
    setSelectedRole(user?.role || "REGULAR_USER")
    setSelectedOrganizationId(user?.organizationId || "")
    setSuccess(false)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUserId || !selectedRole) {
      setError("Pick a user and a role.")
      return
    }
    if (roleMeta?.needsOrg && !selectedOrganizationId) {
      setError("Choose a club for this role.")
      return
    }
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    try {
      const response = await fetch(`/api/users/${selectedUserId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: selectedRole,
          organizationId: roleMeta?.needsOrg ? selectedOrganizationId : null,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(data.error || "Could not update role")
        return
      }
      setSuccess(true)
      await load()
    } catch {
      setError("Network error. Try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (status === "unauthenticated") return null
  if (status === "authenticated" && session.user.role !== "SUPERADMIN") {
    router.push("/dashboard")
    return null
  }

  return (
    <AdminLayout role={(session?.user.role || "SUPERADMIN") as UserRole}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            href="/dashboard/admin/users"
            className="mb-4 inline-flex items-center gap-2 text-sm text-jasmine/50 hover:text-jasmine"
          >
            <ArrowLeft className="h-4 w-4" /> Back to users
          </Link>
          <h1
            className="text-3xl font-semibold text-jasmine"
            style={{ fontFamily: "Fraunces, serif" }}
          >
            Assign a role
          </h1>
          <p className="mt-2 text-sm text-jasmine/50">
            Pick someone on the platform and set their role. Bureau and members need a club.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              <CheckCircle2 className="h-4 w-4" /> Role updated
            </div>
          )}

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-jasmine/30" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className="h-11 border-white/10 bg-white/[0.04] pl-10 text-jasmine placeholder:text-jasmine/30"
            />
          </div>

          <ul className="mb-6 max-h-56 divide-y divide-white/5 overflow-y-auto rounded-xl border border-white/10">
            {filtered.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(user.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition ${
                    selectedUserId === user.id
                      ? "bg-pomegranate/15 text-jasmine"
                      : "text-jasmine/70 hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{user.name}</span>
                    <span className="ml-2 text-xs text-jasmine/40">{user.email}</span>
                  </span>
                  <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-jasmine/50">
                    {user.role === "REGULAR_USER" ? "Public" : user.role}
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-jasmine/40">No users match</li>
            )}
          </ul>

          {selectedUserId && (
            <form onSubmit={handleSubmit} className="space-y-5 border-t border-white/10 pt-5">
              <p className="text-sm text-jasmine/60">
                Updating <span className="font-semibold text-jasmine">{selectedUser?.name}</span>
              </p>

              <div className="space-y-2">
                <Label className="text-jasmine/70">Role</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {ROLE_OPTIONS.map((role) => (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => setSelectedRole(role.value)}
                      className={`rounded-xl border px-3 py-3 text-left text-sm transition ${
                        selectedRole === role.value
                          ? "border-pomegranate/50 bg-pomegranate/15 text-jasmine"
                          : "border-white/10 bg-white/[0.02] text-jasmine/60 hover:border-white/20"
                      }`}
                    >
                      <span className="font-medium">{role.label}</span>
                      {role.needsOrg && (
                        <span className="mt-0.5 block text-[11px] text-jasmine/40">Needs a club</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {roleMeta?.needsOrg && (
                <div className="space-y-2">
                  <Label className="text-jasmine/70">Club</Label>
                  {loadingOrgs ? (
                    <p className="text-sm text-jasmine/40">Loading clubs…</p>
                  ) : organizations.length === 0 ? (
                    <p className="text-sm text-jasmine/40">No clubs yet. Create one first.</p>
                  ) : (
                    <div className="grid max-h-48 gap-2 overflow-y-auto">
                      {organizations.map((org) => (
                        <button
                          key={org.id}
                          type="button"
                          onClick={() => setSelectedOrganizationId(org.id)}
                          className={`rounded-xl border px-3 py-2.5 text-left text-sm ${
                            selectedOrganizationId === org.id
                              ? "border-[#1F5C57]/50 bg-[#1F5C57]/20 text-jasmine"
                              : "border-white/10 text-jasmine/60 hover:border-white/20"
                          }`}
                        >
                          {org.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <Button
                type="submit"
                disabled={
                  isLoading ||
                  !selectedRole ||
                  (Boolean(roleMeta?.needsOrg) && !selectedOrganizationId)
                }
                className="h-11 w-full rounded-xl bg-pomegranate text-jasmine hover:bg-pomegranate/90"
              >
                {isLoading ? "Saving…" : "Save role"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
