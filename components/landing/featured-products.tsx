import Link from "next/link"

import { Container } from "@/components/container"
import { buttonVariants } from "@/components/ui/button"
import { ProductGrid } from "@/features/products/components/product-grid"
import type { Product } from "@/features/products/types"

type FeaturedProductsProps = {
  products: Product[]
  title?: string
  /** How many of the passed products to render. */
  limit?: number
}

export const FeaturedProducts = ({
  products,
  title = "Featured",
  limit = 8,
}: FeaturedProductsProps) => {
  const featured = products.slice(0, limit)

  if (featured.length === 0) return null

  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            {title}
          </h2>
          <Link
            href="/products"
            // Distinguishes it from the collections section's "View all".
            aria-label="View all products"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            View all
          </Link>
        </div>

        {/* No priority images here — the hero image is the LCP element. */}
        <ProductGrid products={featured} />
      </Container>
    </section>
  )
}
