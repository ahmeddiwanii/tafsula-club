import { useState } from "react"
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native"
import { Link, router } from "expo-router"
import { useAuth } from "../src/auth"
import { ApiError } from "../src/api"
import { Button, ErrorText, Field, Screen, Subtitle, Title } from "../src/ui"
import { colors } from "../src/theme"

export default function LoginScreen() {
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const onSubmit = async () => {
    setError("")
    setBusy(true)
    try {
      await login(email.trim(), password)
      router.replace("/(tabs)")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <Title>Tafsula</Title>
          <Subtitle>Sign in to your club. Tokens stay on this device, not in the database URL.</Subtitle>
          <ErrorText>{error}</ErrorText>
          <Field
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
          />
          <Field
            secureTextEntry
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
          />
          <Button label={busy ? "Signing in…" : "Sign in"} onPress={onSubmit} disabled={busy} />
          <Link href="/register" style={{ marginTop: 18, color: colors.indigo, fontWeight: "700" }}>
            Create an account
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}
