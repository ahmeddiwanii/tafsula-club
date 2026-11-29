import { useCallback, useEffect, useState } from "react"
import { RefreshControl, ScrollView, Text } from "react-native"
import { router } from "expo-router"
import { api, ApiError } from "../../src/api"
import { Card, ErrorText, Loading, Screen, Subtitle, Title } from "../../src/ui"
import { colors } from "../../src/theme"

type Catalog = {
  events: Array<{
    id: string
    title: string
    startAt: string
    location?: string | null
    venue?: string | null
    organization?: { name: string }
    _count?: { registrations: number }
  }>
}

export default function EventsScreen() {
  const [data, setData] = useState<Catalog["events"]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setError("")
    try {
      const catalog = await api<Catalog>("/api/public/catalog")
      setData(catalog.events || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load events.")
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
        <Title>Events</Title>
        <Subtitle>Public and club nights from the live database.</Subtitle>
        <ErrorText>{error}</ErrorText>
        {data.map((event) => (
          <Card key={event.id} onPress={() => router.push(`/event/${event.id}`)}>
            <Text style={{ fontWeight: "800", color: colors.soot }}>{event.title}</Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>
              {event.organization?.name || "Club"} · {new Date(event.startAt).toLocaleString()}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  )
}
