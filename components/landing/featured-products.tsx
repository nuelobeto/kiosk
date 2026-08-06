import Link from "next/link"

import { Container } from "@/components/container"
import { buttonVariants } from "@/components/ui/button"
import { ProductCard } from "@/features/products/components/product-card"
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
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {/* No priority images here — the hero image is the LCP element. */}
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  )
}
