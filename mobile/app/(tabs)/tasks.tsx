import { useCallback, useEffect, useState } from "react"
import { RefreshControl, ScrollView, Text } from "react-native"
import { api, ApiError } from "../../src/api"
import { useAuth } from "../../src/auth"
import { Card, ErrorText, Loading, Screen, Subtitle, Title } from "../../src/ui"
import { colors } from "../../src/theme"

type HomePayload = {
  tasks?: Array<{
    id: string
    status: string
    task: { title: string; description?: string | null; priority: string; dueDate?: string | null; team?: { name: string } }
  }>
  stats?: { members: number; upcomingEvents: number; tasks: number }
}

type MemberRow = { id: string; name: string; email: string; role: string }

export default function TasksScreen() {
  const { user } = useAuth()
  const isHr = user?.role === "HR" || user?.role === "SUPERADMIN"
  const [home, setHome] = useState<HomePayload | null>(null)
  const [members, setMembers] = useState<MemberRow[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setError("")
    try {
      const payload = await api<HomePayload>("/api/mobile/home")
      setHome(payload)
      if (isHr && user?.organizationId) {
        const list = await api<MemberRow[]>("/api/mobile/members")
        setMembers(Array.isArray(list) ? list : [])
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load this tab.")
    } finally {
      setLoading(false)
    }
  }, [isHr, user?.organizationId])

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <Loading />

  return (
    <Screen>
      <ScrollView refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}>
        <Title>{isHr ? "Bureau" : "Tasks"}</Title>
        <Subtitle>
          {isHr
            ? "Members and workload for this club. Story Studio stays on the web dashboard."
            : "Assignments from your teams."}
        </Subtitle>
        <ErrorText>{error}</ErrorText>

        {isHr
          ? members.map((member) => (
              <Card key={member.id}>
                <Text style={{ fontWeight: "800", color: colors.soot }}>{member.name}</Text>
                <Text style={{ color: colors.muted, marginTop: 4 }}>
                  {member.role} · {member.email}
                </Text>
              </Card>
            ))
          : (home?.tasks || []).map((row) => (
              <Card key={row.id}>
                <Text style={{ fontWeight: "800", color: colors.soot }}>{row.task.title}</Text>
                <Text style={{ color: colors.muted, marginTop: 4 }}>
                  {row.task.team?.name || "Team"} · {row.task.priority} · {row.status}
                </Text>
                {row.task.description ? (
                  <Text style={{ marginTop: 8, color: colors.soot }}>{row.task.description}</Text>
                ) : null}
              </Card>
            ))}
      </ScrollView>
    </Screen>
  )
}
