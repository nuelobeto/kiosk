"use client"

import Link from "next/link"
import { ShoppingBag } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

import { useCart } from "../context"

/**
 * Renders as a link to /cart so it still works without JavaScript, and opens
 * the drawer instead once hydrated.
 */
export const CartButton = () => {
  const { cart, openCart } = useCart()
  const count = cart?.totalQuantity ?? 0

  return (
    <Link
      href="/cart"
      onClick={(event) => {
        event.preventDefault()
        openCart()
      }}
      aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
      className={buttonVariants({
        variant: "ghost",
        size: "icon",
        className: "relative",
      })}
    >
      <ShoppingBag />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground tabular-nums">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  )
}
