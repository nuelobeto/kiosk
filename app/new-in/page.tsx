import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { ProductListing } from "@/features/products/components/product-listing"
import { loadProducts } from "@/features/products/load"

export const metadata: Metadata = {
  title: "New in",
  description: "The latest arrivals, newest first.",
  alternates: { canonical: "/new-in" },
  openGraph: {
    title: "New in",
    description: "The latest arrivals, newest first.",
    url: "/new-in",
  },
}

type PageProps = {
  searchParams: Promise<{ after?: string }>
}

export default async function NewInPage({ searchParams }: PageProps) {
  const { after } = await searchParams
  const { products, hasNextPage, endCursor } = await loadProducts({
    after,
    // Newest by creation date. This store has no curated "new in" collection,
    // so recency stands in for merchandising.
    sort: { sortKey: "CREATED_AT", reverse: true },
    label: "new-in",
  })

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <ProductListing
          title="New in"
          description="The latest additions to the range, freshest first."
          products={products}
          hasNextPage={hasNextPage}
          endCursor={endCursor}
          basePath="/new-in"
          after={after}
          emptyMessage="New arrivals will show up here as soon as they land."
        />
      </main>
      <Footer />
    </>
  )
}
