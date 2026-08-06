// Test fixtures for the products feature. Not imported by app code.

import type { Product, ProductVariant } from "./types"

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

export function makeVariant(
  overrides: Partial<ProductVariant> = {}
): ProductVariant {
  return {
    id: "gid://shopify/ProductVariant/1",
    title: "Default Title",
    availableForSale: true,
    price: { amount: "120.00", currencyCode: "USD" },
    compareAtPrice: null,
    // What Shopify returns for a product with no real options.
    selectedOptions: [{ name: "Title", value: "Default Title" }],
    ...overrides,
  }
}

type SizeSpec = {
  value: string
  amount: string
  availableForSale?: boolean
  compareAtPrice?: string
}

/** A product with one "Size" option, for exercising variant selection. */
export function makeSizedProduct(
  sizes: SizeSpec[] = [
    { value: "S", amount: "120.00" },
    { value: "M", amount: "130.00", availableForSale: false },
    { value: "L", amount: "140.00" },
  ]
): Product {
  return makeProduct({
    variants: {
      edges: sizes.map((size, i) => ({
        node: makeVariant({
          id: `gid://shopify/ProductVariant/${i + 1}`,
          title: size.value,
          availableForSale: size.availableForSale ?? true,
          price: { amount: size.amount, currencyCode: "USD" },
          compareAtPrice: size.compareAtPrice
            ? { amount: size.compareAtPrice, currencyCode: "USD" }
            : null,
          selectedOptions: [{ name: "Size", value: size.value }],
        }),
      })),
    },
  })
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
