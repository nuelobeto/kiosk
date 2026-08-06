// Test fixtures for the products feature. Not imported by app code.

import type { Product } from "./types"

export function makeProduct(overrides: Partial<Product> = {}): Product {
  const id = overrides.id ?? "gid://shopify/Product/1"

  return {
    id,
    title: "Merino Crew Neck",
    handle: "merino-crew-neck",
    description: "A midweight merino crew.",
    availableForSale: true,
    featuredImage: {
      url: "https://cdn.shopify.com/s/files/1/0000/0001/products/crew.jpg",
      altText: "Merino crew neck in oatmeal",
      width: 1200,
      height: 1500,
    },
    priceRange: { minVariantPrice: { amount: "120.00", currencyCode: "USD" } },
    compareAtPriceRange: {
      minVariantPrice: { amount: "0.0", currencyCode: "USD" },
    },
    ...overrides,
  }
}

export function makeProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, i) =>
    makeProduct({
      id: `gid://shopify/Product/${i + 1}`,
      title: `Product ${i + 1}`,
      handle: `product-${i + 1}`,
      featuredImage: {
        url: `https://cdn.shopify.com/s/files/1/0000/0001/products/${i + 1}.jpg`,
        altText: `Product ${i + 1}`,
        width: 1200,
        height: 1500,
      },
    })
  )
}
