import "server-only"

import { cookies } from "next/headers"

import { isSecureCookie } from "@/lib/cookies"
import type { TokenSet } from "@/lib/shopify/customer-account"

const ACCESS_TOKEN = "customerAccessToken"
const REFRESH_TOKEN = "customerRefreshToken"
const ID_TOKEN = "customerIdToken"
const EXPIRES_AT = "customerTokenExpiresAt"

// Short-lived, single-use values that tie a callback to the request that
// started it.
const OAUTH_STATE = "oauthState"
const OAUTH_VERIFIER = "oauthVerifier"

const THIRTY_DAYS = 60 * 60 * 24 * 30
const TEN_MINUTES = 60 * 10

const base = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: isSecureCookie(),
  path: "/",
})

export type StoredSession = {
  accessToken: string
  refreshToken: string | null
  idToken: string | null
  expiresAt: number
}

export async function readSession(): Promise<StoredSession | null> {
  const store = await cookies()
  const accessToken = store.get(ACCESS_TOKEN)?.value

  if (!accessToken) return null

  return {
    accessToken,
    refreshToken: store.get(REFRESH_TOKEN)?.value ?? null,
    idToken: store.get(ID_TOKEN)?.value ?? null,
    expiresAt: Number(store.get(EXPIRES_AT)?.value ?? 0),
  }
}

/** Kept out of component bodies so rendering stays free of impure calls. */
export function isSessionExpired(session: StoredSession): boolean {
  return session.expiresAt <= Date.now()
}

export async function writeSession(tokens: TokenSet): Promise<void> {
  const store = await cookies()

  store.set(ACCESS_TOKEN, tokens.accessToken, {
    ...base(),
    maxAge: THIRTY_DAYS,
  })
  store.set(EXPIRES_AT, String(tokens.expiresAt), {
    ...base(),
    maxAge: THIRTY_DAYS,
  })

  if (tokens.refreshToken) {
    store.set(REFRESH_TOKEN, tokens.refreshToken, {
      ...base(),
      maxAge: THIRTY_DAYS,
    })
  }

  if (tokens.idToken) {
    store.set(ID_TOKEN, tokens.idToken, { ...base(), maxAge: THIRTY_DAYS })
  }
}

export async function clearSession(): Promise<void> {
  const store = await cookies()

  for (const name of [ACCESS_TOKEN, REFRESH_TOKEN, ID_TOKEN, EXPIRES_AT]) {
    store.delete(name)
  }
}

export async function startOAuth(
  state: string,
  verifier: string
): Promise<void> {
  const store = await cookies()

  store.set(OAUTH_STATE, state, { ...base(), maxAge: TEN_MINUTES })
  store.set(OAUTH_VERIFIER, verifier, { ...base(), maxAge: TEN_MINUTES })
}

export async function readOAuth(): Promise<{
  state: string | undefined
  verifier: string | undefined
}> {
  const store = await cookies()

  return {
    state: store.get(OAUTH_STATE)?.value,
    verifier: store.get(OAUTH_VERIFIER)?.value,
  }
}

export async function clearOAuth(): Promise<void> {
  const store = await cookies()

  store.delete(OAUTH_STATE)
  store.delete(OAUTH_VERIFIER)
}
