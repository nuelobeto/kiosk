// Test fixtures for the collections feature. Not imported by app code.

import type { Collection } from "./types"

export function makeCollection(
  overrides: Partial<Collection> = {}
): Collection {
  return {
    id: "gid://shopify/Collection/1",
    title: "Outerwear",
    handle: "outerwear",
    description: "Shells, parkas and mid-layers.",
    image: {
      url: "https://cdn.shopify.com/s/files/1/0000/0001/collections/outerwear.jpg",
      altText: "Outerwear",
      width: 1200,
      height: 900,
    },
    ...overrides,
  }
}

export function makeCollections(count: number): Collection[] {
  return Array.from({ length: count }, (_, i) =>
    makeCollection({
      id: `gid://shopify/Collection/${i + 1}`,
      title: `Collection ${i + 1}`,
      handle: `collection-${i + 1}`,
      image: {
        url: `https://cdn.shopify.com/s/files/1/0000/0001/collections/${i + 1}.jpg`,
        altText: `Collection ${i + 1}`,
        width: 1200,
        height: 900,
      },
    })
  )
}
