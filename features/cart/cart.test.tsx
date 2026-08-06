import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeCart, makeCartLine } from "./fixtures"

// This file exercises the real provider, unlike the global stub in the setup.
vi.unmock("@/features/cart/context")

const addToCart = vi.fn()
const setLineQuantity = vi.fn()

vi.mock("./actions", () => ({
  addToCart: (...args: unknown[]) => addToCart(...args),
  setLineQuantity: (...args: unknown[]) => setLineQuantity(...args),
}))

const { CartProvider } = await import("./context")
const { CartDrawer } = await import("./components/cart-drawer")
const { CartButton } = await import("./components/cart-button")
const { AddToCartButton } = await import("./components/add-to-cart-button")

const mockHydration = (cart: unknown) => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ json: async () => ({ cart }) })
  )
}

const renderCart = (ui: React.ReactNode) =>
  render(
    <CartProvider>
      {ui}
      <CartDrawer />
    </CartProvider>
  )

describe("cart", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockHydration(null)
  })

  it("hydrates the badge from the existing cart", async () => {
    mockHydration(makeCart())

    renderCart(<CartButton />)

    expect(
      await screen.findByRole("link", { name: /cart, 2 items/i })
    ).toBeInTheDocument()
  })

  it("shows no badge for an empty cart", async () => {
    renderCart(<CartButton />)

    const link = await screen.findByRole("link", { name: "Cart" })
    expect(link).toHaveAttribute("href", "/cart")
  })

  it("survives a failed hydration request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")))

    renderCart(<CartButton />)

    expect(
      await screen.findByRole("link", { name: "Cart" })
    ).toBeInTheDocument()
  })

  it("adds an item and opens the drawer", async () => {
    const user = userEvent.setup()
    addToCart.mockResolvedValue(makeCart())

    renderCart(
      <AddToCartButton merchandiseId="gid://variant/1" available={true} />
    )

    await user.click(screen.getByRole("button", { name: "Add to cart" }))

    expect(addToCart).toHaveBeenCalledWith("gid://variant/1", 1)
    expect(await screen.findByRole("dialog")).toBeVisible()
    expect(screen.getByText("Merino Crew Neck")).toBeInTheDocument()
  })

  it("reports a failure to add without opening the drawer", async () => {
    const user = userEvent.setup()
    addToCart.mockRejectedValue(new Error("sold out"))

    renderCart(
      <AddToCartButton merchandiseId="gid://variant/1" available={true} />
    )

    await user.click(screen.getByRole("button", { name: "Add to cart" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /could not add that to your cart/i
    )
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("does not call the action for a sold-out variant", async () => {
    renderCart(
      <AddToCartButton merchandiseId="gid://variant/1" available={false} />
    )

    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled()
    expect(addToCart).not.toHaveBeenCalled()
  })

  it("increments a line from the drawer", async () => {
    const user = userEvent.setup()
    mockHydration(makeCart())
    setLineQuantity.mockResolvedValue(
      makeCart({ lines: [makeCartLine({ quantity: 3 })] })
    )

    renderCart(<CartButton />)

    await user.click(
      await screen.findByRole("link", { name: /cart, 2 items/i })
    )
    await user.click(
      await screen.findByRole("button", { name: /increase quantity/i })
    )

    expect(setLineQuantity).toHaveBeenCalledWith("gid://shopify/CartLine/1", 3)

    // The badge itself is inert behind the open modal, so assert on the drawer.
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Cart (3)" })).toBeVisible()
    )
  })

  it("removes a line from the drawer", async () => {
    const user = userEvent.setup()
    mockHydration(makeCart())
    setLineQuantity.mockResolvedValue(makeCart({ lines: [] }))

    renderCart(<CartButton />)

    await user.click(
      await screen.findByRole("link", { name: /cart, 2 items/i })
    )
    await user.click(await screen.findByRole("button", { name: /remove/i }))

    expect(setLineQuantity).toHaveBeenCalledWith("gid://shopify/CartLine/1", 0)
    expect(await screen.findByText(/your cart is empty/i)).toBeVisible()
  })

  it("links to Shopify checkout with the cart's own url", async () => {
    const user = userEvent.setup()
    mockHydration(makeCart())

    renderCart(<CartButton />)

    await user.click(
      await screen.findByRole("link", { name: /cart, 2 items/i })
    )

    expect(
      await screen.findByRole("link", { name: "Checkout" })
    ).toHaveAttribute("href", "https://kiosk.myshopify.com/cart/c/abc123")
  })
})
