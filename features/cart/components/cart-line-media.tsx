import Image from "next/image"
import Link from "next/link"

import { formatPrice } from "@/features/products/utils"

import type { CartLine } from "../types"

/** Shared by the drawer and the cart page so both read identically. */
export const CartLineMedia = ({ line }: { line: CartLine }) => {
  const { merchandise } = line
  // "Default Title" is Shopify's placeholder for products without options.
  const variantLabel =
    merchandise.title === "Default Title" ? null : merchandise.title

  return (
    <div className="flex gap-4">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
        {merchandise.image && (
          <Image
            src={merchandise.image.url}
            alt={merchandise.image.altText ?? merchandise.product.title}
            fill
            sizes="80px"
            className="object-cover"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${merchandise.product.handle}`}
          className="text-sm font-medium hover:underline"
        >
          {merchandise.product.title}
        </Link>
        {variantLabel && (
          <p className="mt-0.5 text-sm text-muted-foreground">{variantLabel}</p>
        )}
        <p className="mt-1 text-sm">{formatPrice(line.cost.totalAmount)}</p>
      </div>
    </div>
  )
}
