import "server-only"

import { cookies } from "next/headers"

import { isSecureCookie } from "@/lib/cookies"

const CART_COOKIE = "cartId"
const THIRTY_DAYS = 60 * 60 * 24 * 30

export async function getCartId(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value
}

export async function setCartId(id: string): Promise<void> {
  const store = await cookies()

  store.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: THIRTY_DAYS,
  })
}

export async function clearCartId(): Promise<void> {
  ;(await cookies()).delete(CART_COOKIE)
}
