import { Redirect, Tabs } from "expo-router"
import { Text } from "react-native"
import { useAuth } from "../../src/auth"
import { Loading } from "../../src/ui"
import { colors } from "../../src/theme"

export default function TabsLayout() {
  const { ready, user } = useAuth()
  if (!ready) return <Loading />
  if (!user) return <Redirect href="/login" />

  const isHr = user.role === "HR" || user.role === "SUPERADMIN"

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.plaster },
        headerTintColor: colors.soot,
        tabBarActiveTintColor: colors.pomegranate,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.jasmine, borderTopColor: colors.line },
        tabBarLabelStyle: { fontWeight: "700", fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home", tabBarIcon: () => <Text>⌂</Text> }}
      />
      <Tabs.Screen
        name="events"
        options={{ title: "Events", tabBarIcon: () => <Text>◉</Text> }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: isHr ? "Bureau" : "Tasks",
          tabBarIcon: () => <Text>✓</Text>,
        }}
      />
      <Tabs.Screen
        name="clubs"
        options={{ title: "Clubs", tabBarIcon: () => <Text>○</Text> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "You", tabBarIcon: () => <Text>●</Text> }}
      />
    </Tabs>
  )
}
