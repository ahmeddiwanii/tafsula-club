import { ReactNode } from "react"
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native"
import { colors, space } from "./theme"

export function Screen({ children }: { children: ReactNode }) {
  return <View style={styles.screen}>{children}</View>
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>
}

export function Subtitle({ children }: { children: ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>
}

export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} style={styles.input} {...props} />
}

export function Button({
  label,
  onPress,
  disabled,
  tone = "primary",
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  tone?: "primary" | "ghost"
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        tone === "ghost" && styles.ghost,
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[styles.buttonLabel, tone === "ghost" && { color: colors.soot }]}>{label}</Text>
    </Pressable>
  )
}

export function Card({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={styles.card}>
        {children}
      </Pressable>
    )
  }
  return <View style={styles.card}>{children}</View>
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.pomegranate} />
    </View>
  )
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null
  return <Text style={styles.error}>{children}</Text>
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.plaster, padding: space.md },
  title: { fontSize: 28, fontWeight: "800", color: colors.soot, marginBottom: 6 },
  subtitle: { fontSize: 15, color: colors.muted, marginBottom: space.md, lineHeight: 22 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.soot,
    marginBottom: space.sm,
  },
  button: {
    backgroundColor: colors.pomegranate,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  buttonLabel: { color: "#fff", fontWeight: "700", fontSize: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: space.md,
    marginBottom: space.sm,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { color: colors.pomegranate, marginBottom: space.sm },
})
