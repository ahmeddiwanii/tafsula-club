"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { UserRole } from "../../../../types/user"
import { AdminLayout } from "../../../../components/layout/admin-layout"
import Link from "next/link"
import { Search, Users, Shield, Mail, Building2, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

export default function UsersPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [users, setUsers] = useState<any[]>([])
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    }

    if (status === "authenticated" && session.user.role === "SUPERADMIN") {
      fetchUsers()
    }
  }, [status, router, session])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredUsers(users)
    } else {
      const query = searchQuery.toLowerCase()
      setFilteredUsers(
        users.filter(
          (user) =>
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            (user.organization?.name && user.organization.name.toLowerCase().includes(query)),
        ),
      )
    }
  }, [searchQuery, users])

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users")
      if (!response.ok) throw new Error("Failed to fetch users")
      const data = await response.json()
      setUsers(data)
      setFilteredUsers(data)
      setIsLoading(false)
    } catch (error) {
      setError("Failed to load users. Please try again.")
      setIsLoading(false)
    }
  }

  const formatRoleLabel = (role: string) => {
    switch (role) {
      case "SUPERADMIN": return "Super admin"
      case "REGULAR_USER": return "Public user"
      default:
        return role.charAt(0) + role.slice(1).toLowerCase()
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "SUPERADMIN": return "text-pomegranate bg-pomegranate/10 border-pomegranate/25"
      case "HR": return "text-tile bg-tile/10 border-tile/25"
      case "MEMBER": return "text-saffron bg-saffron/10 border-saffron/25"
      case "REGULAR_USER": return "text-jasmine/70 bg-jasmine/5 border-jasmine/15"
      default: return "text-jasmine/60 bg-white/5 border-white/10"
    }
  }

  const userRole = (session?.user?.role || "SUPERADMIN") as UserRole

  if (isLoading) {
    return (
      <AdminLayout role={userRole}>
        <div className="flex justify-center items-center h-[60vh]">
          <div className="w-12 h-12 border-4 border-pomegranate/20 border-t-pomegranate rounded-full animate-spin" />
        </div>
      </AdminLayout>
    )
  }

  if (error) {
    return (
      <AdminLayout role={userRole}>
        <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 text-center">
          <p className="text-red-400 font-medium">{error}</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout role={userRole}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-jasmine mb-1" style={{ fontFamily: "Fraunces, serif" }}>
              All users
            </h1>
            <p className="text-jasmine/50 text-sm">Everyone on Tafsula — clubs, members, and public accounts.</p>
          </div>
          <Button asChild className="bg-pomegranate hover:bg-pomegranate/90 text-jasmine">
            <Link href="/dashboard/admin/users/new">
              <UserPlus className="w-4 h-4 mr-2" /> Invite user
            </Link>
          </Button>
        </div>

        {/* Search */}
        <div className="relative group max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jasmine/25 group-focus-within:text-pomegranate transition-colors" />
          <input
            type="text"
            placeholder="Search users by name, email, or org..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-[#0a0a0f] border border-jasmine/10 rounded-xl text-jasmine placeholder:text-jasmine/25 focus:outline-none focus:border-pomegranate/40 focus:ring-1 focus:ring-pomegranate/30 transition-all"
          />
        </div>

        {filteredUsers.length === 0 ? (
          <div className="p-12 rounded-2xl border border-white/5 bg-[#0a0a0f] text-center">
            <Users className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-jasmine/40">No users match your search.</p>
            <Button asChild variant="outline" className="mt-4 border-jasmine/15 text-jasmine/70">
              <Link href="/dashboard/admin/users/new">Invite user</Link>
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-[#0a0a0f] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-xs font-bold text-white/40 uppercase tracking-widest">User</th>
                    <th className="px-6 py-4 text-xs font-bold text-white/40 uppercase tracking-widest">Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-white/40 uppercase tracking-widest">Organization</th>
                    <th className="px-6 py-4 text-xs font-bold text-white/40 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((user, i) => (
                    <motion.tr 
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-white/90">{user.name}</span>
                          <span className="text-xs text-white/40 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" /> {user.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getRoleColor(user.role)}`}>
                          <Shield className="w-3 h-3" />
                          {formatRoleLabel(user.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {user.organization ? (
                          <div className="flex items-center gap-2 text-sm text-white/70">
                            <Building2 className="w-4 h-4 text-white/20" />
                            {user.organization.name}
                          </div>
                        ) : (
                          <span className="text-sm text-jasmine/30 italic">No club</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <a
                          href={`mailto:${user.email}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-jasmine/10 bg-white/5 hover:bg-pomegranate/10 text-jasmine/50 hover:text-jasmine text-xs font-semibold transition-colors"
                        >
                          <Mail className="w-3 h-3" /> Email user
                        </a>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
