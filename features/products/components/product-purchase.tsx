"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { Product } from "../types"
import {
  findVariant,
  formatPrice,
  getInitialSelection,
  getOptionNames,
  getOptionValues,
  getProductVariants,
  hasSelectableOptions,
  isOnSale,
  isOptionValueAvailable,
} from "../utils"

type ProductPurchaseProps = {
  product: Product
}

export const ProductPurchase = ({ product }: ProductPurchaseProps) => {
  const variants = getProductVariants(product)
  const [selection, setSelection] = useState(() =>
    getInitialSelection(variants)
  )

  const selectedVariant = findVariant(variants, selection)
  const price = selectedVariant?.price ?? product.priceRange.minVariantPrice
  const compareAt =
    selectedVariant?.compareAtPrice ??
    product.compareAtPriceRange?.minVariantPrice
  const onSale = isOnSale(price, compareAt)

  // No variants queried at all means we cannot reason about stock; fall back to
  // the product-level flag so the page still renders something sensible.
  const inStock = selectedVariant
    ? selectedVariant.availableForSale
    : product.availableForSale

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-baseline gap-3">
          <p
            className={cn(
              "text-2xl font-semibold",
              onSale && "text-destructive"
            )}
          >
            {formatPrice(price)}
          </p>
          {onSale && compareAt && (
            <p className="text-base text-muted-foreground line-through">
              {formatPrice(compareAt)}
            </p>
          )}
          {onSale && <Badge>Sale</Badge>}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Tax included. Shipping calculated at checkout.
        </p>
      </div>

      {hasSelectableOptions(variants) &&
        getOptionNames(variants).map((name) => (
          <fieldset key={name}>
            <legend className="text-sm font-medium">{name}</legend>

            <div className="mt-3 flex flex-wrap gap-2">
              {getOptionValues(variants, name).map((value) => {
                const checked = selection[name] === value
                const available = isOptionValueAvailable(
                  variants,
                  selection,
                  name,
                  value
                )

                return (
                  <label
                    key={value}
                    className={cn(
                      "cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors",
                      "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                      checked
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:bg-muted",
                      // Still selectable when out of stock, so shoppers can see
                      // the price and switch away. Just marked clearly.
                      !available &&
                        !checked &&
                        "text-muted-foreground line-through"
                    )}
                  >
                    <input
                      type="radio"
                      name={name}
                      value={value}
                      checked={checked}
                      onChange={() =>
                        setSelection((current) => ({
                          ...current,
                          [name]: value,
                        }))
                      }
                      className="sr-only"
                    />
                    {value}
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}

      <div className="space-y-2">
        {/* TODO: wire to the cart module — cartLinesAdd with selectedVariant.id. */}
        <Button size="lg" className="w-full px-4" disabled>
          {inStock ? "Add to cart" : "Sold out"}
        </Button>
        {inStock && (
          <p className="text-center text-xs text-muted-foreground">
            Checkout is not wired up yet.
          </p>
        )}
      </div>
    </div>
  )
}
