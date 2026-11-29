import { Text } from "react-native"
import { router } from "expo-router"
import { useAuth } from "../../src/auth"
import { apiBase } from "../../src/api"
import { Button, Card, Screen, Subtitle, Title } from "../../src/ui"
import { colors } from "../../src/theme"

export default function ProfileScreen() {
  const { user, logout } = useAuth()

  return (
    <Screen>
      <Title>You</Title>
      <Subtitle>Session is stored in the OS keychain / Keystore, not in the app binary.</Subtitle>
      <Card>
        <Text style={{ fontWeight: "800", color: colors.soot }}>{user?.name}</Text>
        <Text style={{ color: colors.muted, marginTop: 4 }}>{user?.email}</Text>
        <Text style={{ color: colors.muted, marginTop: 4 }}>{user?.role}</Text>
        <Text style={{ color: colors.muted, marginTop: 8 }}>API {apiBase() || "(not set)"}</Text>
      </Card>
      <Button
        label="Sign out"
        tone="ghost"
        onPress={async () => {
          await logout()
          router.replace("/login")
        }}
      />
    </Screen>
  )
}
