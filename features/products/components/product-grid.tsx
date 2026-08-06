import { cn } from "@/lib/utils"

import type { Product } from "../types"
import { ProductCard } from "./product-card"

type ProductGridProps = {
  products: Product[]
  /** How many leading images to preload. Only set above the fold. */
  priorityCount?: number
  className?: string
}

export const ProductGrid = ({
  products,
  priorityCount = 0,
  className,
}: ProductGridProps) => {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {products.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={i < priorityCount}
        />
      ))}
    </div>
  )
}
