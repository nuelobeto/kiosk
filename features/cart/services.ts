import { shopifyClient } from "@/lib/shopify/client"

import {
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  GET_CART,
} from "./queries"
import type {
  Cart,
  CartCreateResponse,
  CartLinesAddResponse,
  CartLinesRemoveResponse,
  CartLinesUpdateResponse,
  CartResponse,
  CartUserError,
  RawCart,
} from "./types"

// Carts are per-shopper and change on every mutation, so nothing here may be
// cached — the client's "force-cache" default would be actively wrong.
const NO_CACHE = { cache: "no-store" } as const

function flatten(cart: RawCart | null): Cart | null {
  if (!cart) return null

  return { ...cart, lines: cart.lines.edges.map((e) => e.node) }
}

function assertNoUserErrors(errors: CartUserError[]) {
  if (errors.length > 0) {
    throw new Error(
      `Shopify cart error: ${errors.map((e) => e.message).join("; ")}`
    )
  }
}

export type CartLineInput = {
  merchandiseId: string
  quantity: number
}

/** Returns null when the cart has expired or was already checked out. */
export async function getCart(cartId: string): Promise<Cart | null> {
  const data = await shopifyClient<CartResponse>({
    query: GET_CART,
    variables: { id: cartId },
    ...NO_CACHE,
  })

  return flatten(data.cart)
}

export async function createCart(lines: CartLineInput[] = []): Promise<Cart> {
  const data = await shopifyClient<CartCreateResponse>({
    query: CART_CREATE,
    variables: { lines },
    ...NO_CACHE,
  })

  assertNoUserErrors(data.cartCreate.userErrors)

  const cart = flatten(data.cartCreate.cart)
  if (!cart) throw new Error("Shopify returned no cart from cartCreate")

  return cart
}

export async function addCartLines(
  cartId: string,
  lines: CartLineInput[]
): Promise<Cart | null> {
  const data = await shopifyClient<CartLinesAddResponse>({
    query: CART_LINES_ADD,
    variables: { cartId, lines },
    ...NO_CACHE,
  })

  assertNoUserErrors(data.cartLinesAdd.userErrors)
  return flatten(data.cartLinesAdd.cart)
}

export async function updateCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[]
): Promise<Cart | null> {
  const data = await shopifyClient<CartLinesUpdateResponse>({
    query: CART_LINES_UPDATE,
    variables: { cartId, lines },
    ...NO_CACHE,
  })

  assertNoUserErrors(data.cartLinesUpdate.userErrors)
  return flatten(data.cartLinesUpdate.cart)
}

export async function removeCartLines(
  cartId: string,
  lineIds: string[]
): Promise<Cart | null> {
  const data = await shopifyClient<CartLinesRemoveResponse>({
    query: CART_LINES_REMOVE,
    variables: { cartId, lineIds },
    ...NO_CACHE,
  })

  assertNoUserErrors(data.cartLinesRemove.userErrors)
  return flatten(data.cartLinesRemove.cart)
}
