import { useEffect, useState } from "react"
import { ScrollView, Text } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { api, ApiError } from "../../src/api"
import { Button, Card, ErrorText, Loading, Screen, Title } from "../../src/ui"
import { colors } from "../../src/theme"

type EventDetail = {
  id: string
  title: string
  description?: string | null
  startAt: string
  venue?: string | null
  location?: string | null
  format?: string
  organization?: { name: string }
}

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<EventDetail>(`/api/events/${id}`)
      .then(setEvent)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Event not found."))
  }, [id])

  const register = async () => {
    setBusy(true)
    setError("")
    setMessage("")
    try {
      await api(`/api/events/${id}/register`, { method: "POST" })
      setMessage("You are registered.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not register.")
    } finally {
      setBusy(false)
    }
  }

  if (!event && !error) return <Loading />

  return (
    <Screen>
      <ScrollView>
        <Title>{event?.title || "Event"}</Title>
        <ErrorText>{error}</ErrorText>
        {message ? <Text style={{ color: colors.indigo, marginBottom: 8 }}>{message}</Text> : null}
        {event ? (
          <Card>
            <Text style={{ color: colors.muted }}>
              {event.organization?.name} · {new Date(event.startAt).toLocaleString()}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>
              {event.venue || event.location || "Location TBA"} · {event.format}
            </Text>
            {event.description ? (
              <Text style={{ marginTop: 12, color: colors.soot, lineHeight: 22 }}>{event.description}</Text>
            ) : null}
          </Card>
        ) : null}
        <Button label={busy ? "Registering…" : "Register"} onPress={register} disabled={busy} />
      </ScrollView>
    </Screen>
  )
}
