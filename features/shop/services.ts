import { shopifyClient } from "@/lib/shopify/client"

import { GET_SHOP } from "./queries"

export type ShopPolicy = {
  title: string
  url: string
}

export type Shop = {
  name: string
  description: string | null
  privacyPolicy: ShopPolicy | null
  refundPolicy: ShopPolicy | null
  termsOfService: ShopPolicy | null
  shippingPolicy: ShopPolicy | null
}

type ShopResponse = { shop: Shop }

export async function getShop(): Promise<Shop> {
  const data = await shopifyClient<ShopResponse>({
    query: GET_SHOP,
    revalidate: 3600,
  })

  return data.shop
}

/**
 * Only the policies the merchant has actually published. Shopify returns null
 * for unconfigured ones, and linking to a policy that does not exist is worse
 * than omitting it.
 */
export function publishedPolicies(shop: Shop | null): ShopPolicy[] {
  if (!shop) return []

  return [
    shop.privacyPolicy,
    shop.refundPolicy,
    shop.shippingPolicy,
    shop.termsOfService,
  ].filter((policy): policy is ShopPolicy => Boolean(policy?.url))
}
