import { getCollections } from "./services"
import type { CollectionsResult } from "./types"

export const COLLECTIONS_PAGE_SIZE = 24

const EMPTY: CollectionsResult = {
  collections: [],
  hasNextPage: false,
  endCursor: null,
}

type LoadCollectionsOptions = {
  first?: number
  after?: string
  label?: string
}

/** Degrades to an empty list rather than failing the page. See products/load. */
export async function loadCollections({
  first = COLLECTIONS_PAGE_SIZE,
  after,
  label = "collections",
}: LoadCollectionsOptions = {}): Promise<CollectionsResult> {
  try {
    return await getCollections(first, after)
  } catch (error) {
    console.error(`[${label}] could not load collections from Shopify:`, error)
    return EMPTY
  }
}
