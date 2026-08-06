import { shopifyClient } from "@/lib/shopify/client"
import { GET_PRODUCTS, GET_PRODUCT_BY_HANDLE } from "./queries"
import type {
  Product,
  ProductsResponse,
  ProductByHandleResponse,
  ProductsResult,
} from "./types"

export async function getProducts(
  first = 20,
  after?: string
): Promise<ProductsResult> {
  const data = await shopifyClient<ProductsResponse>({
    query: GET_PRODUCTS,
    variables: { first, after },
    revalidate: 60,
  })

  return {
    products: data.products.edges.map((e) => e.node),
    hasNextPage: data.products.pageInfo.hasNextPage,
    endCursor: data.products.pageInfo.endCursor,
  }
}

// Auto-paginates through every product. Use for sitemaps, sync jobs, etc.
export async function getAllProducts(): Promise<Product[]> {
  const all: Product[] = []
  let after: string | null = null

  do {
    const { products, hasNextPage, endCursor } = await getProducts(
      100,
      after ?? undefined
    )
    all.push(...products)
    after = hasNextPage ? endCursor : null
  } while (after)

  return all
}

export async function getProductByHandle(
  handle: string
): Promise<Product | null> {
  const data = await shopifyClient<ProductByHandleResponse>({
    query: GET_PRODUCT_BY_HANDLE,
    variables: { handle },
    revalidate: 60,
  })
  return data.product
}
