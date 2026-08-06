import type { MetadataRoute } from "next"

import { getCollections } from "@/features/collections/services"
import { getAllProducts } from "@/features/products/services"
import { absoluteUrl } from "@/lib/site"

// Revalidated rather than frozen at build time, so new products appear without
// a redeploy.
export const revalidate = 3600

const STATIC_ROUTES = ["/", "/products", "/new-in", "/collections"]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route),
    changeFrequency: "daily",
    priority: route === "/" ? 1 : 0.8,
  }))

  // A storefront outage — or a CI build with no credentials — should still
  // produce a valid sitemap of the static routes.
  try {
    const products = await getAllProducts()

    entries.push(
      ...products.map((product) => ({
        url: absoluteUrl(`/products/${product.handle}`),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }))
    )
  } catch (error) {
    console.error("[sitemap] could not load products:", error)
  }

  try {
    const { collections } = await getCollections(100)

    entries.push(
      ...collections.map((collection) => ({
        url: absoluteUrl(`/collections/${collection.handle}`),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }))
    )
  } catch (error) {
    console.error("[sitemap] could not load collections:", error)
  }

  return entries
}
