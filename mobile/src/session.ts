import * as SecureStore from "expo-secure-store"

const KEY = "tafsula.auth.token"

export async function getToken() {
  try {
    return await SecureStore.getItemAsync(KEY)
  } catch {
    return null
  }
}

export async function setToken(token: string) {
  await SecureStore.setItemAsync(KEY, token, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  })
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(KEY)
}
