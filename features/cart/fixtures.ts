// Test fixtures for the cart feature. Not imported by app code.

import type { Cart, CartLine } from "./types"

export function makeCartLine(overrides: Partial<CartLine> = {}): CartLine {
  return {
    id: "gid://shopify/CartLine/1",
    quantity: 2,
    cost: { totalAmount: { amount: "240.00", currencyCode: "USD" } },
    merchandise: {
      id: "gid://shopify/ProductVariant/1",
      title: "Medium",
      price: { amount: "120.00", currencyCode: "USD" },
      image: {
        url: "https://cdn.shopify.com/s/files/1/0000/0001/products/crew.jpg",
        altText: "Merino crew neck",
        width: 1200,
        height: 1500,
      },
      selectedOptions: [{ name: "Size", value: "Medium" }],
      product: { title: "Merino Crew Neck", handle: "merino-crew-neck" },
    },
    ...overrides,
  }
}

export function makeCart(overrides: Partial<Cart> = {}): Cart {
  const lines = overrides.lines ?? [makeCartLine()]

  return {
    id: "gid://shopify/Cart/abc123",
    checkoutUrl: "https://kiosk.myshopify.com/cart/c/abc123",
    totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
    cost: {
      subtotalAmount: { amount: "240.00", currencyCode: "USD" },
      totalAmount: { amount: "240.00", currencyCode: "USD" },
    },
    ...overrides,
    lines,
  }
}
