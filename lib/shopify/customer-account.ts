const DEFAULT_API_VERSION = "2026-01"

export type CustomerAccountConfig = {
  shopId: string
  clientId: string
  redirectUri: string
  authorizationEndpoint: string
  tokenEndpoint: string
  logoutEndpoint: string
  graphqlEndpoint: string
}

/**
 * The callback must be an HTTPS URL registered in Shopify admin. Shopify does
 * not exempt localhost, so local development needs either a tunnel or a
 * deployed environment — hence the explicit override.
 */
function resolveRedirectUri(): string {
  if (process.env.SHOPIFY_AUTH_REDIRECT_URI) {
    return process.env.SHOPIFY_AUTH_REDIRECT_URI
  }

  const site =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")

  return `${site.replace(/\/$/, "")}/api/auth/callback`
}

/** True when the app has enough configuration to attempt a login. */
export function isCustomerAccountsConfigured(): boolean {
  return Boolean(
    process.env.SHOPIFY_SHOP_ID &&
    process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID
  )
}

export function getCustomerAccountConfig(): CustomerAccountConfig {
  const shopId = process.env.SHOPIFY_SHOP_ID
  const clientId = process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID
  const apiVersion =
    process.env.SHOPIFY_CUSTOMER_ACCOUNT_API_VERSION || DEFAULT_API_VERSION

  if (!shopId) throw new Error("Missing SHOPIFY_SHOP_ID")
  if (!clientId) throw new Error("Missing SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID")

  const auth = `https://shopify.com/authentication/${shopId}`

  return {
    shopId,
    clientId,
    redirectUri: resolveRedirectUri(),
    authorizationEndpoint: `${auth}/oauth/authorize`,
    tokenEndpoint: `${auth}/oauth/token`,
    logoutEndpoint: `${auth}/logout`,
    // Verified against the shop: the myshopify.com/customer/api form returns
    // the storefront, this one returns a real GraphQL response.
    graphqlEndpoint: `https://shopify.com/${shopId}/account/customer/api/${apiVersion}/graphql`,
  }
}

export type TokenSet = {
  accessToken: string
  refreshToken: string | null
  idToken: string | null
  /** Epoch milliseconds. */
  expiresAt: number
}

type TokenResponse = {
  access_token: string
  refresh_token?: string
  id_token?: string
  expires_in: number
  error?: string
  error_description?: string
}

async function requestTokens(body: URLSearchParams): Promise<TokenSet> {
  const { tokenEndpoint } = getCustomerAccountConfig()

  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  })

  const data = (await res.json()) as TokenResponse

  if (!res.ok || data.error || !data.access_token) {
    throw new Error(
      `Shopify token request failed (${res.status}): ${
        data.error_description ?? data.error ?? "unknown error"
      }`
    )
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    idToken: data.id_token ?? null,
    expiresAt: Date.now() + data.expires_in * 1000,
  }
}

export async function exchangeCodeForTokens(
  code: string,
  codeVerifier: string
): Promise<TokenSet> {
  const { clientId, redirectUri } = getCustomerAccountConfig()

  return requestTokens(
    new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      redirect_uri: redirectUri,
      code,
      code_verifier: codeVerifier,
    })
  )
}

export async function refreshTokens(refreshToken: string): Promise<TokenSet> {
  const { clientId } = getCustomerAccountConfig()

  return requestTokens(
    new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      refresh_token: refreshToken,
    })
  )
}

type GraphQLResponse<T> = {
  data?: T
  errors?: { message: string }[]
}

/** The Customer Account API takes the raw token — no "Bearer" prefix. */
export async function customerAccountClient<T, V = Record<string, unknown>>({
  query,
  variables,
  accessToken,
}: {
  query: string
  variables?: V
  accessToken: string
}): Promise<T> {
  const { graphqlEndpoint } = getCustomerAccountConfig()

  const res = await fetch(graphqlEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: accessToken,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(
      `Customer Account API HTTP ${res.status}: ${await res.text()}`
    )
  }

  const json = (await res.json()) as GraphQLResponse<T>

  if (json.errors?.length) {
    throw new Error(
      `Customer Account API error: ${json.errors.map((e) => e.message).join("; ")}`
    )
  }

  if (!json.data) throw new Error("Customer Account API returned no data")

  return json.data
}
