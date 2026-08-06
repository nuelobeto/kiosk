import { expect, test } from "@playwright/test"

/**
 * Shopify rejects http://localhost callback URIs, so a real login cannot run
 * against the local server. These tests assert the wiring we control — the
 * authorize URL we build, the callback's rejection paths, and the signed-out
 * redirect — without ever leaving localhost. The full login is gated at the
 * bottom of the file.
 *
 * Without SHOPIFY_SHOP_ID and the client id — as in CI — the login route sends
 * shoppers to the "not configured" page instead of Shopify, so the tests that
 * inspect the authorize URL skip themselves.
 */
async function startLogin(
  request: import("@playwright/test").APIRequestContext
) {
  const response = await request.get("/api/auth/login", { maxRedirects: 0 })
  const location = response.headers()["location"] ?? ""

  test.skip(
    location.includes("reason=unconfigured"),
    "customer accounts are not configured in this environment"
  )

  return { response, location }
}

test.describe("account auth wiring", () => {
  test("login builds a PKCE authorize url and stores the challenge", async ({
    request,
  }) => {
    const { response } = await startLogin(request)

    expect(response.status()).toBeGreaterThanOrEqual(300)
    expect(response.status()).toBeLessThan(400)

    const location = new URL(response.headers()["location"])
    expect(location.origin + location.pathname).toMatch(
      /^https:\/\/shopify\.com\/authentication\/\d+\/oauth\/authorize$/
    )

    const params = location.searchParams
    expect(params.get("response_type")).toBe("code")
    expect(params.get("code_challenge_method")).toBe("S256")
    expect(params.get("code_challenge")).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(params.get("state")).toBeTruthy()
    expect(params.get("client_id")).toBeTruthy()
    expect(params.get("scope")).toContain("customer-account-api:full")
    expect(params.get("redirect_uri")).toContain("/api/auth/callback")

    // The verifier must be held server-side for the callback to use.
    const cookies = response.headers()["set-cookie"] ?? ""
    expect(cookies).toContain("oauthState")
    expect(cookies).toContain("oauthVerifier")
  })

  test("a fresh login issues a new state each time", async ({ request }) => {
    const stateOf = async () => {
      const { location } = await startLogin(request)
      return new URL(location).searchParams.get("state")
    }

    expect(await stateOf()).not.toBe(await stateOf())
  })

  test("the callback rejects a request with no state", async ({ request }) => {
    const response = await request.get("/api/auth/callback?code=abc", {
      maxRedirects: 0,
    })

    expect(response.headers()["location"]).toContain(
      "/account/error?reason=state"
    )
  })

  test("the callback rejects a mismatched state", async ({ request }) => {
    await request.get("/api/auth/login", { maxRedirects: 0 })

    const response = await request.get(
      "/api/auth/callback?code=abc&state=not-the-stored-one",
      { maxRedirects: 0 }
    )

    expect(response.headers()["location"]).toContain(
      "/account/error?reason=state"
    )
  })

  test("the callback surfaces a cancelled sign-in", async ({ request }) => {
    const response = await request.get(
      "/api/auth/callback?error=access_denied",
      { maxRedirects: 0 }
    )

    expect(response.headers()["location"]).toContain(
      "/account/error?reason=denied"
    )
  })

  test("account redirects to login when signed out", async ({ request }) => {
    const response = await request.get("/account", { maxRedirects: 0 })

    expect(response.status()).toBeGreaterThanOrEqual(300)
    expect(response.headers()["location"]).toContain("/api/auth/login")
  })

  test("logout clears the session cookies", async ({ request }) => {
    const response = await request.get("/api/auth/logout", { maxRedirects: 0 })

    const cookies = response.headers()["set-cookie"] ?? ""
    expect(cookies).toContain("customerAccessToken=")
    // Deletion is an immediate expiry.
    expect(cookies.toLowerCase()).toMatch(/max-age=0|expires=/)
  })
})

test.describe("account pages", () => {
  test("the header links to the account page", async ({ page }) => {
    await page.goto("/")

    await expect(page.getByRole("link", { name: "Account" })).toHaveAttribute(
      "href",
      "/account"
    )
  })

  test("the error page explains what went wrong", async ({ page }) => {
    await page.goto("/account/error?reason=exchange")

    await expect(
      page.getByRole("heading", { level: 1, name: /sign in problem/i })
    ).toBeVisible()
    await expect(page.getByText(/shopify rejected the sign-in/i)).toBeVisible()
    await expect(page.getByRole("link", { name: /try again/i })).toBeVisible()
  })

  test("an unknown reason still renders something useful", async ({ page }) => {
    await page.goto("/account/error?reason=wat")

    await expect(
      page.getByText(/something went wrong signing you in/i)
    ).toBeVisible()
  })

  test("a misconfigured store does not offer a retry", async ({ page }) => {
    await page.goto("/account/error?reason=unconfigured")

    await expect(
      page.getByText(/customer accounts are not configured/i)
    ).toBeVisible()
    await expect(page.getByRole("link", { name: /try again/i })).toHaveCount(0)
  })
})

test.describe("real login", () => {
  // Needs an HTTPS deployment whose callback is registered in Shopify admin,
  // plus a test customer. Skipped everywhere else, including CI.
  test.skip(
    !process.env.E2E_ACCOUNT_EMAIL || !process.env.E2E_ACCOUNT_PASSWORD,
    "set E2E_ACCOUNT_EMAIL and E2E_ACCOUNT_PASSWORD against a deployed origin"
  )

  test("signs in and shows the account page", async ({ page }) => {
    await page.goto("/api/auth/login")

    await page.getByLabel(/email/i).fill(process.env.E2E_ACCOUNT_EMAIL!)
    await page.getByRole("button", { name: /continue|sign in/i }).click()
    await page.getByLabel(/password/i).fill(process.env.E2E_ACCOUNT_PASSWORD!)
    await page.getByRole("button", { name: /sign in|continue/i }).click()

    await page.waitForURL(/\/account$/)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.getByRole("link", { name: /sign out/i })).toBeVisible()
  })
})
