import type { Metadata } from "next"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ProductListing } from "@/features/products/components/product-listing"
import { loadProducts } from "@/features/products/load"

export const metadata: Metadata = {
  title: "Search",
  description: "Search the Kiosk range.",
  alternates: { canonical: "/search" },
  // Result pages are thin and infinite; keep them out of the index.
  robots: { index: false, follow: true },
}

type PageProps = {
  searchParams: Promise<{ q?: string; after?: string }>
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q, after } = await searchParams
  const term = q?.trim() ?? ""

  // No term, no query: an empty search would just list the whole catalogue.
  const results = term
    ? await loadProducts({ after, search: term, label: "search" })
    : null

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <Container className="py-8 md:py-12">
          <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
            Search
          </h1>

          {/* A plain GET form: shareable URLs, and it works without JS. */}
          <form
            action="/search"
            method="get"
            className="mt-6 flex max-w-md gap-2"
          >
            <label htmlFor="search-q" className="sr-only">
              Search products
            </label>
            <Input
              id="search-q"
              type="search"
              name="q"
              defaultValue={term}
              placeholder="Try “snowboard”"
              autoComplete="off"
            />
            <Button type="submit">Search</Button>
          </form>
        </Container>

        {results && (
          <ProductListing
            title={`Results for “${term}”`}
            description={
              results.products.length > 0
                ? "Matching products from across the range."
                : "No products matched that search."
            }
            products={results.products}
            hasNextPage={results.hasNextPage}
            endCursor={results.endCursor}
            basePath="/search"
            after={after}
            params={{ q: term }}
            headingLevel={2}
            emptyMessage="Try a shorter or more general term."
          />
        )}
      </main>
      <Footer />
    </>
  )
}
