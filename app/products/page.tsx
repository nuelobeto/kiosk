import type { Metadata } from "next"
import Link from "next/link"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { buttonVariants } from "@/components/ui/button"
import { ProductGrid } from "@/features/products/components/product-grid"
import { getProducts } from "@/features/products/services"
import type { ProductsResult } from "@/features/products/types"

export const metadata: Metadata = {
  title: "Shop all",
  description: "Browse every piece in the Kiosk range.",
}

const PAGE_SIZE = 24

const EMPTY: ProductsResult = {
  products: [],
  hasNextPage: false,
  endCursor: null,
}

type PageProps = {
  searchParams: Promise<{ after?: string }>
}

/** Same degradation as the landing page: an empty shop beats a 500. */
async function loadProducts(after?: string): Promise<ProductsResult> {
  try {
    return await getProducts(PAGE_SIZE, after)
  } catch (error) {
    console.error("[products] could not load products from Shopify:", error)
    return EMPTY
  }
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const { after } = await searchParams
  const { products, hasNextPage, endCursor } = await loadProducts(after)

  return (
    <>
      <Header />
      <main className="pt-16">
        <Container className="py-8 md:py-12">
          <div className="max-w-xl">
            <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
              Shop all
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Every piece in the range, newest first.
            </p>
          </div>

          {products.length > 0 ? (
            <ProductGrid
              products={products}
              priorityCount={4}
              className="mt-10"
            />
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed py-16 text-center">
              <p className="text-sm font-medium">Nothing to show here yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {after
                  ? "This page is empty. Head back to the start of the catalogue."
                  : "Products will appear here as soon as the store is stocked."}
              </p>
              {after && (
                <Link
                  href="/products"
                  className={buttonVariants({
                    variant: "outline",
                    className: "mt-6",
                  })}
                >
                  Back to the start
                </Link>
              )}
            </div>
          )}

          {(after || hasNextPage) && products.length > 0 && (
            <nav
              aria-label="Pagination"
              className="mt-12 flex items-center justify-center gap-3"
            >
              {after && (
                <Link
                  href="/products"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Back to the start
                </Link>
              )}
              {hasNextPage && endCursor && (
                <Link
                  href={`/products?after=${encodeURIComponent(endCursor)}`}
                  className={buttonVariants({ size: "lg" })}
                >
                  Next page
                </Link>
              )}
            </nav>
          )}
        </Container>
      </main>
      <Footer />
    </>
  )
}
