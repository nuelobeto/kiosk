"use client"

import Link from "next/link"
import { Minus, Plus, Trash2 } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatPrice } from "@/features/products/utils"

import { useCart } from "../context"
import { CartLineMedia } from "./cart-line-media"

export const CartDrawer = () => {
  const { cart, isOpen, closeCart, isUpdating, setQuantity } = useCart()
  const lines = cart?.lines ?? []

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="right" className="flex flex-col p-0">
        <SheetHeader className="border-b p-6 pb-4">
          <SheetTitle className="text-left">
            Cart{cart?.totalQuantity ? ` (${cart.totalQuantity})` : ""}
          </SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
            <Link
              href="/products"
              onClick={closeCart}
              className={buttonVariants({ variant: "outline" })}
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-6 overflow-y-auto p-6">
              {lines.map((line) => (
                <li key={line.id} className="space-y-3">
                  <CartLineMedia line={line} />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        disabled={isUpdating}
                        aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                        onClick={() => setQuantity(line.id, line.quantity - 1)}
                      >
                        <Minus />
                      </Button>
                      <span
                        aria-live="polite"
                        className="w-8 text-center text-sm tabular-nums"
                      >
                        {line.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        disabled={isUpdating}
                        aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                        onClick={() => setQuantity(line.id, line.quantity + 1)}
                      >
                        <Plus />
                      </Button>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={isUpdating}
                      aria-label={`Remove ${line.merchandise.product.title} from cart`}
                      onClick={() => setQuantity(line.id, 0)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-4 border-t p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Subtotal</span>
                <span>{formatPrice(cart!.cost.subtotalAmount)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Shipping and taxes calculated at checkout.
              </p>
              <a
                href={cart!.checkoutUrl}
                className={buttonVariants({
                  size: "lg",
                  className: "w-full px-4",
                })}
              >
                Checkout
              </a>
              <Link
                href="/cart"
                onClick={closeCart}
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "w-full",
                })}
              >
                View full cart
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
