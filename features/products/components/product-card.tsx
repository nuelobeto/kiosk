import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import type { Product } from "../types"
import { formatPrice } from "../utils"

type ProductCardProps = {
  product: Product
  /** Set on above-the-fold cards so Next preloads the image. */
  priority?: boolean
  className?: string
}

export const ProductCard = ({
  product,
  priority,
  className,
}: ProductCardProps) => {
  const price = product.priceRange.minVariantPrice
  const compareAt = product.compareAtPriceRange?.minVariantPrice
  // Shopify returns 0 here when no compare-at price is set.
  const onSale = compareAt
    ? Number(compareAt.amount) > Number(price.amount)
    : false

  return (
    <Link
      href={`/products/${product.handle}`}
      className={cn("group block", className)}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        {product.featuredImage ? (
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText ?? product.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          // muted-foreground on bg-muted is only 4.34:1, below AA.
          <div className="flex h-full items-center justify-center text-sm text-foreground/75">
            No image
          </div>
        )}

        {!product.availableForSale && (
          <Badge variant="secondary" className="absolute top-2 left-2">
            Sold out
          </Badge>
        )}
        {product.availableForSale && onSale && (
          <Badge className="absolute top-2 left-2">Sale</Badge>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <h3 className="line-clamp-1 text-sm font-medium">{product.title}</h3>
        <p className="flex items-baseline gap-2 text-sm">
          <span className={cn(onSale && "text-destructive")}>
            {formatPrice(price)}
          </span>
          {onSale && compareAt && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(compareAt)}
            </span>
          )}
        </p>
      </div>
    </Link>
  )
}
