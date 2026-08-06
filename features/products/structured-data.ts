import { absoluteUrl, SITE_NAME } from "@/lib/site"

import type { Product } from "./types"
import { getProductImages, getProductVariants } from "./utils"

/**
 * schema.org/Product for rich results. Offers are built per variant when
 * variants were queried, otherwise from the product's price range.
 */
export function productJsonLd(product: Product): Record<string, unknown> {
  const url = absoluteUrl(`/products/${product.handle}`)
  const variants = getProductVariants(product)
  const images = getProductImages(product).map((image) => image.url)

  const availability = (available: boolean) =>
    available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"

  const offers =
    variants.length > 0
      ? variants.map((variant) => ({
          "@type": "Offer",
          url,
          priceCurrency: variant.price.currencyCode,
          price: variant.price.amount,
          availability: availability(variant.availableForSale),
          name: variant.title === "Default Title" ? undefined : variant.title,
        }))
      : [
          {
            "@type": "Offer",
            url,
            priceCurrency: product.priceRange.minVariantPrice.currencyCode,
            price: product.priceRange.minVariantPrice.amount,
            availability: availability(product.availableForSale),
          },
        ]

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || undefined,
    image: images.length > 0 ? images : undefined,
    url,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers,
  }
}

export function breadcrumbJsonLd(
  trail: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  }
}

export function storeJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}
