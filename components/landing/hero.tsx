import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Container } from "@/components/container"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { Product } from "@/features/products/types"
import { formatPrice } from "@/features/products/utils"

type HeroProps = {
  /** Product shown in the image slot. Falls back to a placeholder block. */
  product?: Product
}

export const Hero = ({ product }: HeroProps) => {
  const image = product?.featuredImage

  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-sidebar lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center"
    >
      <Container className="grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-16">
        {/* Copy */}
        <div className="max-w-xl">
          <Badge variant="secondary">New season</Badge>

          <h1
            id="hero-heading"
            className="mt-5 font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            Essentials worth keeping
          </h1>

          <p className="mt-5 text-base text-pretty text-muted-foreground md:text-lg">
            Considered materials, honest construction, and pieces that stay in
            rotation long after the season ends.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className={buttonVariants({ size: "lg", className: "px-4" })}
            >
              Shop all
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="/collections"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "px-4",
              })}
            >
              Browse collections
            </Link>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Free shipping over $75 · 30-day returns
          </p>
        </div>

        {/* Image */}
        <div className="relative aspect-4/5 w-full overflow-hidden rounded-2xl bg-muted sm:aspect-3/2 lg:aspect-4/5">
          {image ? (
            <Image
              src={image.url}
              alt={image.altText ?? product?.title ?? ""}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-foreground/75">
              Add a hero image
            </div>
          )}

          {product && (
            <Link
              href={`/products/${product.handle}`}
              className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-xl bg-background/90 p-3 backdrop-blur-md transition-colors hover:bg-background sm:left-auto sm:min-w-64"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">
                  {product.title}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {formatPrice(product.priceRange.minVariantPrice)}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0" />
            </Link>
          )}
        </div>
      </Container>
    </section>
  )
}
