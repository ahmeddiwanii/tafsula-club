import { useState } from "react"
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native"
import { router } from "expo-router"
import { useAuth } from "../src/auth"
import { ApiError } from "../src/api"
import { Button, ErrorText, Field, Screen, Subtitle, Title } from "../src/ui"

export default function RegisterScreen() {
  const { register } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const onSubmit = async () => {
    setError("")
    setBusy(true)
    try {
      await register(name.trim(), email.trim(), password)
      router.replace("/(tabs)")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the account.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <Title>Join Tafsula</Title>
          <Subtitle>Same accounts as the website. Password must be at least 8 characters.</Subtitle>
          <ErrorText>{error}</ErrorText>
          <Field placeholder="Full name" value={name} onChangeText={setName} />
          <Field
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
          />
          <Field secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} />
          <Button label={busy ? "Creating…" : "Create account"} onPress={onSubmit} disabled={busy} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}
