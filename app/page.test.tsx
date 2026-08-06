import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeCollections } from "@/features/collections/fixtures"
import { makeProducts } from "@/features/products/fixtures"

// Mocked so the tests never reach the Storefront API.
const getProducts = vi.fn()
const getCollections = vi.fn()

vi.mock("@/features/products/services", () => ({
  getProducts: (...args: unknown[]) => getProducts(...args),
}))

vi.mock("@/features/collections/services", () => ({
  getCollections: (...args: unknown[]) => getCollections(...args),
}))

const { default: Page } = await import("./page")

const renderPage = async () => render(await Page())

describe("landing page", () => {
  beforeEach(() => {
    getProducts.mockReset()
    getCollections.mockReset()
    getProducts.mockResolvedValue({
      products: makeProducts(9),
      hasNextPage: false,
      endCursor: null,
    })
    getCollections.mockResolvedValue({
      collections: makeCollections(4),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("renders the hero with the first product featured", async () => {
    await renderPage()

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /essentials worth keeping/i,
      })
    ).toBeInTheDocument()

    // The hero's product card links through to the PDP for products[0].
    expect(screen.getByRole("link", { name: /product 1/i })).toHaveAttribute(
      "href",
      "/products/product-1"
    )
  })

  it("does not repeat the hero product in the featured grid", async () => {
    await renderPage()

    const grid = screen
      .getByRole("heading", { name: "Featured" })
      .closest("section")
    expect(grid).not.toBeNull()

    // products[0] goes to the hero, so the grid starts at products[1].
    expect(within(grid!).queryByText("Product 1")).not.toBeInTheDocument()
    expect(within(grid!).getByText("Product 2")).toBeInTheDocument()
  })

  it("caps the featured grid at eight products", async () => {
    getProducts.mockResolvedValue({
      products: makeProducts(20),
      hasNextPage: false,
      endCursor: null,
    })

    await renderPage()

    const grid = screen
      .getByRole("heading", { name: "Featured" })
      .closest("section")
    const links = within(grid!).getAllByRole("link", { name: /^Product \d+/ })
    expect(links).toHaveLength(8)
  })

  it("degrades to a product-less page when the storefront request fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    getProducts.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))

    await renderPage()

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /essentials worth keeping/i,
      })
    ).toBeInTheDocument()
    expect(screen.getByText(/add a hero image/i)).toBeInTheDocument()
    expect(
      screen.queryByRole("heading", { name: "Featured" })
    ).not.toBeInTheDocument()
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })

  it("shows three collection tiles linking to their pages", async () => {
    await renderPage()

    const section = screen
      .getByRole("heading", { name: "Shop by collection" })
      .closest("section")

    expect(
      within(section!).getAllByRole("link", { name: /^Collection \d+/ })
    ).toHaveLength(3)
    expect(
      within(section!).getByRole("link", { name: /^Collection 1/ })
    ).toHaveAttribute("href", "/collections/collection-1")
  })

  it("hides the collection section when there are none", async () => {
    getCollections.mockResolvedValue({
      collections: [],
      hasNextPage: false,
      endCursor: null,
    })

    await renderPage()

    expect(
      screen.queryByRole("heading", { name: "Shop by collection" })
    ).not.toBeInTheDocument()
  })

  it("renders the value props and newsletter sections", async () => {
    await renderPage()

    expect(screen.getByText("Free shipping")).toBeInTheDocument()
    expect(screen.getByText("30-day returns")).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: /get first look at new drops/i })
    ).toBeInTheDocument()
  })

  it("rejects an invalid newsletter email and keeps the form mounted", async () => {
    const user = userEvent.setup()
    await renderPage()

    await user.type(screen.getByLabelText(/email address/i), "not-an-email")
    await user.click(screen.getByRole("button", { name: /subscribe/i }))

    expect(
      await screen.findByText(/enter a valid email address/i)
    ).toBeVisible()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
  })

  it("confirms the subscription for a valid email", async () => {
    const user = userEvent.setup()
    await renderPage()

    await user.type(
      screen.getByLabelText(/email address/i),
      "shopper@example.com"
    )
    await user.click(screen.getByRole("button", { name: /subscribe/i }))

    expect(await screen.findByText(/you're on the list/i)).toBeVisible()
  })
})
