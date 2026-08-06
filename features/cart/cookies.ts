import "server-only"

import { cookies } from "next/headers"

const CART_COOKIE = "cartId"
const THIRTY_DAYS = 60 * 60 * 24 * 30

export async function getCartId(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value
}

/**
 * Secure in production, except when explicitly overridden. WebKit refuses to
 * store Secure cookies over plain HTTP, which is exactly how the e2e suite
 * serves the production build, so the tests set COOKIE_SECURE=false.
 */
function isSecure(): boolean {
  if (process.env.COOKIE_SECURE) return process.env.COOKIE_SECURE === "true"

  return process.env.NODE_ENV === "production"
}

export async function setCartId(id: string): Promise<void> {
  const store = await cookies()

  store.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure(),
    path: "/",
    maxAge: THIRTY_DAYS,
  })
}

export async function clearCartId(): Promise<void> {
  ;(await cookies()).delete(CART_COOKIE)
}
