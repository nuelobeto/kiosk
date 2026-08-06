// features/products/types.ts

export type Money = {
  amount: string
  currencyCode: string
}

export type Image = {
  url: string
  altText: string | null
  width?: number
  height?: number
}

export type ProductVariant = {
  id: string
  title: string
  availableForSale: boolean
  price: Money
  compareAtPrice: Money | null
  selectedOptions: { name: string; value: string }[]
}

export type Product = {
  id: string
  title: string
  handle: string
  description: string
  availableForSale: boolean
  featuredImage: Image | null
  priceRange: { minVariantPrice: Money }
  compareAtPriceRange?: { minVariantPrice: Money }
  images?: { edges: { node: Image }[] }
  variants?: { edges: { node: ProductVariant }[] }
}

/** Subset of Shopify's ProductSortKeys that the storefront actually uses. */
export type ProductSortKey = "CREATED_AT" | "BEST_SELLING" | "PRICE" | "TITLE"

export type ProductSort = {
  sortKey: ProductSortKey
  reverse?: boolean
}

export type PageInfo = {
  hasNextPage: boolean
  endCursor: string | null
}

export type ProductsResponse = {
  products: {
    edges: { node: Product }[]
    pageInfo: PageInfo
  }
}

export type ProductByHandleResponse = {
  product: Product | null
}

// Shape returned by the service (edges flattened).
export type ProductsResult = {
  products: Product[]
  hasNextPage: boolean
  endCursor: string | null
}
