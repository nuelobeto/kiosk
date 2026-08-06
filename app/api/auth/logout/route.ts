import { NextResponse, type NextRequest } from "next/server"

import { clearSession, readSession } from "@/features/account/cookies"
import {
  getCustomerAccountConfig,
  isCustomerAccountsConfigured,
} from "@/lib/shopify/customer-account"

export async function GET(request: NextRequest) {
  const session = await readSession()
  await clearSession()

  // Ending Shopify's own session too, otherwise the next login silently
  // reauthenticates and "sign out" looks broken.
  if (session?.idToken && isCustomerAccountsConfigured()) {
    const { logoutEndpoint, redirectUri } = getCustomerAccountConfig()
    const origin = new URL(redirectUri).origin

    const params = new URLSearchParams({
      id_token_hint: session.idToken,
      post_logout_redirect_uri: origin,
    })

    return NextResponse.redirect(`${logoutEndpoint}?${params}`)
  }

  return NextResponse.redirect(new URL("/", request.url))
}

export const POST = GET
