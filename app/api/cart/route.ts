import { NextResponse } from "next/server"

import { readCart } from "@/features/cart/actions"

// The cart provider hydrates from here on mount, which keeps pages that do not
// otherwise need cookies statically rendered.
export async function GET() {
  try {
    return NextResponse.json({ cart: await readCart() })
  } catch (error) {
    console.error("[cart] could not read the cart:", error)
    return NextResponse.json({ cart: null })
  }
}
