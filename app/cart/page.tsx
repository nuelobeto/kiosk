import type { Metadata } from "next"
import Link from "next/link"
import { Minus, Plus, Trash2 } from "lucide-react"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  readCart,
  removeLineForm,
  setLineQuantityForm,
} from "@/features/cart/actions"
import { CartLineMedia } from "@/features/cart/components/cart-line-media"
import { formatPrice } from "@/features/products/utils"

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the items in your cart.",
  // Per-shopper page: nothing here belongs in an index.
  robots: { index: false, follow: true },
}

// The cart is per-shopper and read from a cookie, so there is nothing to
// prerender. Declaring it up front also stops the catch below from swallowing
// Next's "this route used cookies" control-flow error during a prerender pass.
export const dynamic = "force-dynamic"

async function loadCart() {
  try {
    return await readCart()
  } catch (error) {
    console.error("[cart] could not read the cart:", error)
    return null
  }
}

export default async function CartPage() {
  const cart = await loadCart()
  const lines = cart?.lines ?? []

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <Container className="py-8 md:py-12">
          <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
            Cart
          </h1>

          {lines.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed py-16 text-center">
              <p className="text-sm font-medium">Your cart is empty</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Once you add something it will show up here.
              </p>
              <Link
                href="/products"
                className={buttonVariants({
                  variant: "outline",
                  className: "mt-6",
                })}
              >
                Start shopping
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-16">
              <ul className="divide-y lg:col-span-2">
                {lines.map((line) => (
                  <li
                    key={line.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-6 first:pt-0"
                  >
                    <CartLineMedia line={line} />

                    <div className="flex items-center gap-2">
                      {/* Plain forms so the page works without JavaScript. */}
                      <form action={setLineQuantityForm}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <input
                          type="hidden"
                          name="quantity"
                          value={line.quantity - 1}
                        />
                        <Button
                          type="submit"
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                        >
                          <Minus />
                        </Button>
                      </form>

                      <span className="w-8 text-center text-sm tabular-nums">
                        {line.quantity}
                      </span>

                      <form action={setLineQuantityForm}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <input
                          type="hidden"
                          name="quantity"
                          value={line.quantity + 1}
                        />
                        <Button
                          type="submit"
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                        >
                          <Plus />
                        </Button>
                      </form>

                      <form action={removeLineForm}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove ${line.merchandise.product.title} from cart`}
                        >
                          <Trash2 />
                        </Button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>

              <aside className="h-fit rounded-2xl border p-6">
                <h2 className="text-sm font-medium">Summary</h2>

                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd>{formatPrice(cart!.cost.subtotalAmount)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Shipping</dt>
                    <dd className="text-muted-foreground">
                      Calculated at checkout
                    </dd>
                  </div>
                </dl>

                <a
                  href={cart!.checkoutUrl}
                  className={buttonVariants({
                    size: "lg",
                    className: "mt-6 w-full px-4",
                  })}
                >
                  Checkout
                </a>
              </aside>
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </>
  )
}
