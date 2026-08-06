import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeProducts } from "@/features/products/fixtures"

// Mocked so the tests never reach the Storefront API.
const getProducts = vi.fn()

vi.mock("@/features/products/services", () => ({
  getProducts: (...args: unknown[]) => getProducts(...args),
}))

const { default: Page } = await import("./page")

const renderPage = async (after?: string) =>
  render(await Page({ searchParams: Promise.resolve({ after }) }))

describe("new in page", () => {
  beforeEach(() => {
    getProducts.mockReset()
    getProducts.mockResolvedValue({
      products: makeProducts(6),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("asks Shopify for the newest products first", async () => {
    await renderPage()

    expect(getProducts).toHaveBeenCalledWith({
      first: 24,
      after: undefined,
      sort: { sortKey: "CREATED_AT", reverse: true },
    })
  })

  it("keeps the sort when paginating", async () => {
    await renderPage("cursor-abc")

    expect(getProducts).toHaveBeenCalledWith({
      first: 24,
      after: "cursor-abc",
      sort: { sortKey: "CREATED_AT", reverse: true },
    })
  })

  it("lists the products it was given", async () => {
    await renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "New in" })
    ).toBeInTheDocument()
    expect(screen.getAllByRole("link", { name: /^Product \d+/ })).toHaveLength(
      6
    )
  })

  it("points pagination at its own route", async () => {
    getProducts.mockResolvedValue({
      products: makeProducts(24),
      hasNextPage: true,
      endCursor: "cursor-xyz",
    })

    await renderPage()

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/new-in?after=cursor-xyz"
    )
  })

  it("degrades to an empty state when the storefront request fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    getProducts.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))

    await renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "New in" })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/new arrivals will show up here/i)
    ).toBeInTheDocument()
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })
})
