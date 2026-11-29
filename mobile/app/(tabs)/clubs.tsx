import { useCallback, useEffect, useState } from "react"
import { RefreshControl, ScrollView, Text } from "react-native"
import { router } from "expo-router"
import { api, ApiError } from "../../src/api"
import { Card, ErrorText, Loading, Screen, Subtitle, Title } from "../../src/ui"
import { colors } from "../../src/theme"

type Catalog = {
  organizations: Array<{
    id: string
    name: string
    organizationProfile?: { bio?: string | null; location?: string | null }
    _count?: { user: number; event: number }
  }>
}

export default function ClubsScreen() {
  const [data, setData] = useState<Catalog["organizations"]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setError("")
    try {
      const catalog = await api<Catalog>("/api/public/catalog")
      setData(catalog.organizations || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load clubs.")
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
        <Title>Clubs</Title>
        <Subtitle>Discover organizations hosted on Tafsula.</Subtitle>
        <ErrorText>{error}</ErrorText>
        {data.map((org) => (
          <Card key={org.id} onPress={() => router.push(`/club/${org.id}`)}>
            <Text style={{ fontWeight: "800", color: colors.soot }}>{org.name}</Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>
              {org.organizationProfile?.location || "Tunisia"} · {org._count?.user ?? 0} people
            </Text>
            {org.organizationProfile?.bio ? (
              <Text style={{ color: colors.soot, marginTop: 8 }} numberOfLines={3}>
                {org.organizationProfile.bio}
              </Text>
            ) : null}
          </Card>
        ))}
      </ScrollView>
    </Screen>
  )
}
