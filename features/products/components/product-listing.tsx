import Link from "next/link"

import { Container } from "@/components/container"
import { buttonVariants } from "@/components/ui/button"

import type { Product } from "../types"
import { ProductGrid } from "./product-grid"

type ProductListingProps = {
  title: string
  description: string
  products: Product[]
  hasNextPage: boolean
  endCursor: string | null
  /** Route the pagination links point at, e.g. "/products". */
  basePath: string
  /** Cursor the current page was loaded with, if any. */
  after?: string
  emptyMessage?: string
}

export const ProductListing = ({
  title,
  description,
  products,
  hasNextPage,
  endCursor,
  basePath,
  after,
  emptyMessage = "Products will appear here as soon as the store is stocked.",
}: ProductListingProps) => {
  const isEmpty = products.length === 0

  return (
    <Container className="py-8 md:py-12">
      <div className="max-w-xl">
        <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{description}</p>
      </div>

      {isEmpty ? (
        <div className="mt-10 rounded-2xl border border-dashed py-16 text-center">
          <p className="text-sm font-medium">Nothing to show here yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {after
              ? "This page is empty. Head back to the start of the catalogue."
              : emptyMessage}
          </p>
          {after && (
            <Link
              href={basePath}
              className={buttonVariants({
                variant: "outline",
                className: "mt-6",
              })}
            >
              Back to the start
            </Link>
          )}
        </div>
      ) : (
        <ProductGrid products={products} priorityCount={4} className="mt-10" />
      )}

      {!isEmpty && (after || hasNextPage) && (
        <nav
          aria-label="Pagination"
          className="mt-12 flex items-center justify-center gap-3"
        >
          {after && (
            <Link
              href={basePath}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Back to the start
            </Link>
          )}
          {hasNextPage && endCursor && (
            <Link
              href={`${basePath}?after=${encodeURIComponent(endCursor)}`}
              className={buttonVariants({ size: "lg" })}
            >
              Next page
            </Link>
          )}
        </nav>
      )}
    </Container>
  )
}
