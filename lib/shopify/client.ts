const domain = process.env.SHOPIFY_STORE_DOMAIN
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN
const apiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2026-01"

if (!domain) throw new Error("Missing SHOPIFY_STORE_DOMAIN")
if (!token) throw new Error("Missing SHOPIFY_STOREFRONT_ACCESS_TOKEN")

const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`

export type ShopifyFetchOptions<V> = {
  query: string
  variables?: V
  cache?: RequestCache
  revalidate?: number
}

export type GraphQLResponse<T> = {
  data?: T
  errors?: { message: string; extensions?: Record<string, unknown> }[]
}

export async function shopifyClient<T, V = Record<string, unknown>>({
  query,
  variables,
  cache = "force-cache",
  revalidate,
}: ShopifyFetchOptions<V>): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": token as string,
    },
    body: JSON.stringify({ query, variables }),
    cache,
    ...(revalidate !== undefined ? { next: { revalidate } } : {}),
  })

  if (!res.ok) {
    throw new Error(`Shopify HTTP ${res.status}: ${await res.text()}`)
  }

  const json = (await res.json()) as GraphQLResponse<T>

  if (json.errors?.length) {
    throw new Error(
      `Shopify GraphQL error: ${json.errors.map((e) => e.message || e.extensions?.code).join("; ")}`
    )
  }

  if (!json.data) throw new Error("Shopify returned no data")
  return json.data
}
