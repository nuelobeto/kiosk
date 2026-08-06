import type { Image, Money, Product, ProductVariant } from "./types"

export function formatPrice({ amount, currencyCode }: Money): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(Number(amount))
}

/** Shopify reports 0 rather than null when no compare-at price is set. */
export function isOnSale(price: Money, compareAt?: Money | null): boolean {
  return compareAt ? Number(compareAt.amount) > Number(price.amount) : false
}

export function getProductImages(product: Product): Image[] {
  const images = product.images?.edges.map((e) => e.node) ?? []

  // featuredImage is usually the first entry of images, but not guaranteed.
  if (
    product.featuredImage &&
    !images.some((image) => image.url === product.featuredImage?.url)
  ) {
    return [product.featuredImage, ...images]
  }

  return images.length > 0
    ? images
    : product.featuredImage
      ? [product.featuredImage]
      : []
}

export function getProductVariants(product: Product): ProductVariant[] {
  return product.variants?.edges.map((e) => e.node) ?? []
}

/**
 * Shopify gives products without real options a single "Default Title" variant.
 * There is nothing for a customer to choose in that case.
 */
export function hasSelectableOptions(variants: ProductVariant[]): boolean {
  if (variants.length > 1) return true

  return (
    variants[0]?.selectedOptions.some(
      (option) => option.value !== "Default Title"
    ) ?? false
  )
}

/** Option names in the order Shopify returns them, e.g. ["Size", "Colour"]. */
export function getOptionNames(variants: ProductVariant[]): string[] {
  const names: string[] = []

  for (const variant of variants) {
    for (const option of variant.selectedOptions) {
      if (!names.includes(option.name)) names.push(option.name)
    }
  }

  return names
}

export function getOptionValues(
  variants: ProductVariant[],
  name: string
): string[] {
  const values: string[] = []

  for (const variant of variants) {
    for (const option of variant.selectedOptions) {
      if (option.name === name && !values.includes(option.value)) {
        values.push(option.value)
      }
    }
  }

  return values
}

export function findVariant(
  variants: ProductVariant[],
  selection: Record<string, string>
): ProductVariant | undefined {
  return variants.find((variant) =>
    variant.selectedOptions.every(
      (option) => selection[option.name] === option.value
    )
  )
}

/** The selection to start on: first in-stock variant, else the first variant. */
export function getInitialSelection(
  variants: ProductVariant[]
): Record<string, string> {
  const variant = variants.find((v) => v.availableForSale) ?? variants[0]

  return Object.fromEntries(
    variant?.selectedOptions.map((option) => [option.name, option.value]) ?? []
  )
}

/**
 * Whether picking `value` for `name` leads to an in-stock variant, holding the
 * other current selections fixed. Used to mark unavailable combinations.
 */
export function isOptionValueAvailable(
  variants: ProductVariant[],
  selection: Record<string, string>,
  name: string,
  value: string
): boolean {
  return variants.some(
    (variant) =>
      variant.availableForSale &&
      variant.selectedOptions.every((option) =>
        option.name === name
          ? option.value === value
          : selection[option.name] === option.value
      )
  )
}
