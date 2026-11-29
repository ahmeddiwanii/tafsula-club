import { useEffect, useState } from "react"
import { ScrollView, Text } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { api, ApiError } from "../../src/api"
import { Button, Card, ErrorText, Loading, Screen, Title } from "../../src/ui"
import { colors } from "../../src/theme"

type Org = {
  id: string
  name: string
  organizationProfile?: { bio?: string | null; location?: string | null }
}

export default function ClubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [org, setOrg] = useState<Org | null>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<Org>(`/api/organizations/${id}`)
      .then(setOrg)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Club not found."))
  }, [id])

  const join = async () => {
    setBusy(true)
    setError("")
    setMessage("")
    try {
      await api(`/api/organizations/${id}/join`, { method: "POST", body: JSON.stringify({}) })
      setMessage("Join request sent.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not join.")
    } finally {
      setBusy(false)
    }
  }

  if (!org && !error) return <Loading />

  return (
    <Screen>
      <ScrollView>
        <Title>{org?.name || "Club"}</Title>
        <ErrorText>{error}</ErrorText>
        {message ? <Text style={{ color: colors.indigo, marginBottom: 8 }}>{message}</Text> : null}
        <Card>
          <Text style={{ color: colors.muted }}>{org?.organizationProfile?.location || "Tunisia"}</Text>
          {org?.organizationProfile?.bio ? (
            <Text style={{ marginTop: 8, color: colors.soot, lineHeight: 22 }}>{org.organizationProfile.bio}</Text>
          ) : null}
        </Card>
        <Button label={busy ? "Sending…" : "Request to join"} onPress={join} disabled={busy} />
      </ScrollView>
    </Screen>
  )
}
