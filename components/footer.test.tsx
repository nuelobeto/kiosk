import { render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeCollections } from "@/features/collections/fixtures"

vi.unmock("@/components/footer")

const getCollections = vi.fn()
const getShop = vi.fn()

vi.mock("@/features/collections/services", () => ({
  getCollections: (...args: unknown[]) => getCollections(...args),
}))

vi.mock("@/features/shop/services", async () => {
  const actual = await vi.importActual<
    typeof import("@/features/shop/services")
  >("@/features/shop/services")

  return { ...actual, getShop: () => getShop() }
})

const { Footer } = await import("./footer")

const shopWithPolicies = {
  name: "Kiosk",
  description: null,
  privacyPolicy: {
    title: "Privacy Policy",
    url: "https://checkout.shopify.com/1/policies/privacy.html",
  },
  refundPolicy: null,
  termsOfService: null,
  shippingPolicy: null,
}

describe("Footer", () => {
  beforeEach(() => {
    getCollections.mockReset()
    getShop.mockReset()
    getShop.mockResolvedValue(shopWithPolicies)
    getCollections.mockResolvedValue({
      collections: makeCollections(3),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("lists the store's live collections", async () => {
    render(await Footer())

    const nav = screen.getByRole("navigation", { name: "Collections" })
    expect(within(nav).getAllByRole("link")).toHaveLength(3)
    expect(
      within(nav).getByRole("link", { name: "Collection 1" })
    ).toHaveAttribute("href", "/collections/collection-1")
  })

  it("only links policies the merchant has published", async () => {
    render(await Footer())

    expect(
      screen.getByRole("link", { name: "Privacy Policy" })
    ).toHaveAttribute("href", shopWithPolicies.privacyPolicy.url)
    expect(screen.queryByRole("link", { name: /refund/i })).toBeNull()
    expect(screen.queryByRole("link", { name: /terms/i })).toBeNull()
  })

  it("omits the policy row entirely when none are published", async () => {
    getShop.mockResolvedValue({ ...shopWithPolicies, privacyPolicy: null })

    render(await Footer())

    expect(
      screen.queryByRole("link", { name: /privacy|terms|refund/i })
    ).toBeNull()
  })

  it("drops the collections column when the store has none", async () => {
    getCollections.mockResolvedValue({
      collections: [],
      hasNextPage: false,
      endCursor: null,
    })

    render(await Footer())

    expect(screen.queryByRole("navigation", { name: "Collections" })).toBeNull()
  })

  it("still renders when the storefront is unreachable", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    getShop.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))
    getCollections.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))

    render(await Footer())

    expect(screen.getByRole("navigation", { name: "Shop" })).toBeInTheDocument()
    expect(screen.getByText(/all rights reserved/i)).toBeInTheDocument()

    consoleError.mockRestore()
  })

  it("points every link at a route that exists", async () => {
    render(await Footer())

    const internal = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => href.startsWith("/"))

    const known = [
      "/",
      "/products",
      "/new-in",
      "/collections",
      "/cart",
      "/search",
      "/account",
      "/products/gift-card",
    ]

    for (const href of internal) {
      const ok =
        known.includes(href) ||
        href.startsWith("/collections/") ||
        href.startsWith("/products/")

      expect(ok, `${href} is not a route this app serves`).toBe(true)
    }
  })
})
