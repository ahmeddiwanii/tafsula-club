import { useCallback, useEffect, useState } from "react"
import { RefreshControl, ScrollView, Text } from "react-native"
import { router } from "expo-router"
import { api, ApiError } from "../../src/api"
import { useAuth } from "../../src/auth"
import { Card, ErrorText, Loading, Screen, Subtitle, Title } from "../../src/ui"
import { colors } from "../../src/theme"

type HomePayload = {
  role: string
  stats?: { members: number; upcomingEvents: number; tasks: number }
  events?: Array<{ id: string; title: string; startAt: string; location?: string | null; venue?: string | null }>
  tasks?: Array<{ id: string; status: string; task: { id: string; title: string; priority: string; dueDate?: string | null } }>
  teams?: Array<{ id: string; name: string; purpose?: string | null }>
}

export default function HomeScreen() {
  const { user } = useAuth()
  const [data, setData] = useState<HomePayload | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setError("")
    try {
      setData(await api<HomePayload>("/api/mobile/home"))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load home.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <Loading />

  return (
    <Screen>
      <ScrollView refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}>
        <Title>{user?.name}</Title>
        <Subtitle>
          {user?.role === "HR" ? "Bureau" : user?.role === "SUPERADMIN" ? "Platform admin" : "Member"}
          {user?.organization?.name ? ` · ${user.organization.name}` : ""}
        </Subtitle>
        <ErrorText>{error}</ErrorText>

        {data?.stats ? (
          <Card>
            <Text style={{ fontWeight: "800", color: colors.soot }}>This club</Text>
            <Text style={{ color: colors.muted, marginTop: 6 }}>
              {data.stats.members} members · {data.stats.upcomingEvents} upcoming events · {data.stats.tasks} tasks
            </Text>
          </Card>
        ) : null}

        {(data?.events || []).map((event) => (
          <Card key={event.id} onPress={() => router.push(`/event/${event.id}`)}>
            <Text style={{ fontWeight: "800", color: colors.soot }}>{event.title}</Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>
              {new Date(event.startAt).toLocaleString()} · {event.venue || event.location || "TBA"}
            </Text>
          </Card>
        ))}

        {(data?.tasks || []).slice(0, 5).map((row) => (
          <Card key={row.id}>
            <Text style={{ fontWeight: "800", color: colors.soot }}>{row.task.title}</Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>
              {row.task.priority} · {row.status}
            </Text>
          </Card>
        ))}

        {!data?.events?.length && !data?.tasks?.length && !error ? (
          <Subtitle>Nothing scheduled yet. Pull to refresh.</Subtitle>
        ) : null}
      </ScrollView>
    </Screen>
  )
}
