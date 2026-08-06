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
  /** Extra query params to preserve across pagination, e.g. a search term. */
  params?: Record<string, string>
  /** Drop to 2 when the host page already owns the h1. */
  headingLevel?: 1 | 2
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
  params,
  headingLevel = 1,
  emptyMessage = "Products will appear here as soon as the store is stocked.",
}: ProductListingProps) => {
  const Heading = headingLevel === 2 ? "h2" : "h1"
  const isEmpty = products.length === 0

  // Pagination has to carry any other params along, or a search term is lost
  // the moment you page forward.
  const hrefFor = (cursor?: string) => {
    const search = new URLSearchParams(params)
    if (cursor) search.set("after", cursor)
    const qs = search.toString()

    return qs ? `${basePath}?${qs}` : basePath
  }

  return (
    <Container className="py-8 md:py-12">
      <div className="max-w-xl">
        <Heading className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </Heading>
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
              href={hrefFor()}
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
              href={hrefFor()}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Back to the start
            </Link>
          )}
          {hasNextPage && endCursor && (
            <Link
              href={hrefFor(endCursor)}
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
