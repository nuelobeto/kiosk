"use server"

import { revalidatePath } from "next/cache"

import { clearCartId, getCartId, setCartId } from "./cookies"
import {
  addCartLines,
  createCart,
  getCart,
  removeCartLines,
  updateCartLines,
} from "./services"
import type { Cart } from "./types"

/** Reads the cart behind the current cookie. Null when absent or expired. */
export async function readCart(): Promise<Cart | null> {
  const cartId = await getCartId()
  if (!cartId) return null

  return getCart(cartId)
}

export async function addToCart(
  merchandiseId: string,
  quantity = 1
): Promise<Cart> {
  const lines = [{ merchandiseId, quantity }]
  const cartId = await getCartId()

  if (cartId) {
    // Null here means the cart expired or was checked out; fall through and
    // start a fresh one rather than dropping the shopper's click.
    const updated = await addCartLines(cartId, lines)
    if (updated) {
      revalidatePath("/cart")
      return updated
    }
  }

  const created = await createCart(lines)
  await setCartId(created.id)
  revalidatePath("/cart")

  return created
}

export async function setLineQuantity(
  lineId: string,
  quantity: number
): Promise<Cart | null> {
  const cartId = await getCartId()
  if (!cartId) return null

  const cart =
    quantity > 0
      ? await updateCartLines(cartId, [{ id: lineId, quantity }])
      : await removeCartLines(cartId, [lineId])

  revalidatePath("/cart")
  return cart
}

export async function removeLine(lineId: string): Promise<Cart | null> {
  return setLineQuantity(lineId, 0)
}

/** Form-action wrappers so the cart page works without JavaScript. */
export async function setLineQuantityForm(formData: FormData): Promise<void> {
  const lineId = String(formData.get("lineId"))
  const quantity = Number(formData.get("quantity"))

  await setLineQuantity(lineId, quantity)
}

export async function removeLineForm(formData: FormData): Promise<void> {
  await removeLine(String(formData.get("lineId")))
}

export async function abandonCart(): Promise<void> {
  await clearCartId()
  revalidatePath("/cart")
}
