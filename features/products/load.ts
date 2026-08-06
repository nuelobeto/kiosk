import { getProducts, type GetProductsOptions } from "./services"
import type { ProductsResult } from "./types"

export const PAGE_SIZE = 24

const EMPTY: ProductsResult = {
  products: [],
  hasNextPage: false,
  endCursor: null,
}

type LoadProductsOptions = GetProductsOptions & {
  /** Used only to label the log line. */
  label?: string
}

/**
 * Listing pages degrade rather than fail: a storefront outage — or a CI build
 * with no credentials — shows an empty state instead of a 500. Logged, not
 * swallowed silently.
 */
export async function loadProducts({
  label = "products",
  first = PAGE_SIZE,
  ...options
}: LoadProductsOptions = {}): Promise<ProductsResult> {
  try {
    return await getProducts({ first, ...options })
  } catch (error) {
    console.error(`[${label}] could not load products from Shopify:`, error)
    return EMPTY
  }
}
