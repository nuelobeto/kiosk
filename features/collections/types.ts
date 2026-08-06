// features/collections/types.ts

import type { Image, PageInfo, Product } from "@/features/products/types"

export type Collection = {
  id: string
  title: string
  handle: string
  description: string
  image: Image | null
}

export type CollectionWithProducts = Collection & {
  products: Product[]
  hasNextPage: boolean
  endCursor: string | null
}

/** Raw node from GET_COLLECTIONS, before the image fallback is applied. */
type CollectionNode = Collection & {
  products?: { edges: { node: { featuredImage: Image | null } }[] }
}

export type CollectionsResponse = {
  collections: {
    edges: { node: CollectionNode }[]
    pageInfo: PageInfo
  }
}

export type CollectionByHandleResponse = {
  collection:
    | (Collection & {
        products: {
          edges: { node: Product }[]
          pageInfo: PageInfo
        }
      })
    | null
}

// Shape returned by the service (edges flattened).
export type CollectionsResult = {
  collections: Collection[]
  hasNextPage: boolean
  endCursor: string | null
}
