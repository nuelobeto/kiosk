import { NextResponse, type NextRequest } from "next/server"

import {
  readSession,
  startOAuth,
  writeSession,
} from "@/features/account/cookies"
import { codeChallengeFrom, randomToken } from "@/features/account/pkce"
import {
  getCustomerAccountConfig,
  isCustomerAccountsConfigured,
  refreshTokens,
} from "@/lib/shopify/customer-account"

export async function GET(request: NextRequest) {
  if (!isCustomerAccountsConfigured()) {
    return NextResponse.redirect(
      new URL("/account/error?reason=unconfigured", request.url)
    )
  }

  const returnTo = request.nextUrl.searchParams.get("returnTo") ?? "/account"

  // An expired access token with a live refresh token needs no round trip to
  // Shopify's login screen.
  const session = await readSession()
  if (session?.refreshToken) {
    try {
      await writeSession(await refreshTokens(session.refreshToken))
      return NextResponse.redirect(new URL(returnTo, request.url))
    } catch {
      // Fall through to a full login.
    }
  }

  const { authorizationEndpoint, clientId, redirectUri } =
    getCustomerAccountConfig()

  const state = randomToken(16)
  const verifier = randomToken(32)

  await startOAuth(state, verifier)

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email customer-account-api:full",
    state,
    code_challenge: await codeChallengeFrom(verifier),
    code_challenge_method: "S256",
  })

  return NextResponse.redirect(`${authorizationEndpoint}?${params}`)
}
