import { NextResponse, type NextRequest } from "next/server"

import { clearOAuth, readOAuth, writeSession } from "@/features/account/cookies"
import { exchangeCodeForTokens } from "@/lib/shopify/customer-account"

const failed = (request: NextRequest, reason: string) =>
  NextResponse.redirect(new URL(`/account/error?reason=${reason}`, request.url))

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams

  if (params.get("error")) {
    await clearOAuth()
    return failed(request, "denied")
  }

  const code = params.get("code")
  const state = params.get("state")
  const stored = await readOAuth()

  // A mismatched or missing state means this callback did not come from a
  // login this browser started.
  if (!code || !state || !stored.state || state !== stored.state) {
    await clearOAuth()
    return failed(request, "state")
  }

  if (!stored.verifier) {
    await clearOAuth()
    return failed(request, "expired")
  }

  try {
    await writeSession(await exchangeCodeForTokens(code, stored.verifier))
  } catch (error) {
    console.error("[auth] token exchange failed:", error)
    await clearOAuth()
    return failed(request, "exchange")
  }

  await clearOAuth()

  return NextResponse.redirect(new URL("/account", request.url))
}
