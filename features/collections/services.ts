import { shopifyClient } from "@/lib/shopify/client"
import { GET_COLLECTIONS, GET_COLLECTION_BY_HANDLE } from "./queries"
import type {
  CollectionByHandleResponse,
  CollectionsResponse,
  CollectionsResult,
  CollectionWithProducts,
} from "./types"

export async function getCollections(
  first = 20,
  after?: string
): Promise<CollectionsResult> {
  const data = await shopifyClient<CollectionsResponse>({
    query: GET_COLLECTIONS,
    variables: { first, after },
    revalidate: 60,
  })

  return {
    collections: data.collections.edges.map(({ node }) => {
      const { products, ...collection } = node

      return {
        ...collection,
        // Collection images are optional in Shopify admin; fall back to the
        // first product so the tile still has artwork.
        image:
          collection.image ?? products?.edges[0]?.node.featuredImage ?? null,
      }
    }),
    hasNextPage: data.collections.pageInfo.hasNextPage,
    endCursor: data.collections.pageInfo.endCursor,
  }
}

export async function getCollectionByHandle(
  handle: string,
  first = 20,
  after?: string
): Promise<CollectionWithProducts | null> {
  const data = await shopifyClient<CollectionByHandleResponse>({
    query: GET_COLLECTION_BY_HANDLE,
    variables: { handle, first, after },
    revalidate: 60,
  })

  if (!data.collection) return null

  const { products, ...collection } = data.collection

  return {
    ...collection,
    products: products.edges.map((e) => e.node),
    hasNextPage: products.pageInfo.hasNextPage,
    endCursor: products.pageInfo.endCursor,
  }
}
