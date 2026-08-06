import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeProducts } from "@/features/products/fixtures"

// Mocked so the tests never reach the Storefront API.
const getProducts = vi.fn()

vi.mock("@/features/products/services", () => ({
  getProducts: (...args: unknown[]) => getProducts(...args),
}))

const { default: Page } = await import("./page")

const renderPage = async (q?: string, after?: string) =>
  render(await Page({ searchParams: Promise.resolve({ q, after }) }))

describe("search page", () => {
  beforeEach(() => {
    getProducts.mockReset()
    getProducts.mockResolvedValue({
      products: makeProducts(3),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("shows the form and no results before a term is entered", async () => {
    await renderPage()

    expect(screen.getByLabelText(/search products/i)).toBeInTheDocument()
    expect(getProducts).not.toHaveBeenCalled()
    expect(screen.queryByRole("heading", { level: 2 })).not.toBeInTheDocument()
  })

  it("searches Shopify for the term", async () => {
    await renderPage("snowboard")

    expect(getProducts).toHaveBeenCalledWith({
      first: 24,
      after: undefined,
      search: "snowboard",
    })
    expect(screen.getAllByRole("link", { name: /^Product \d+/ })).toHaveLength(
      3
    )
  })

  it("trims the term and keeps it in the input", async () => {
    await renderPage("  wax  ")

    expect(getProducts).toHaveBeenCalledWith({
      first: 24,
      after: undefined,
      search: "wax",
    })
    expect(screen.getByLabelText(/search products/i)).toHaveValue("wax")
  })

  it("ignores a whitespace-only term", async () => {
    await renderPage("   ")

    expect(getProducts).not.toHaveBeenCalled()
  })

  it("keeps the term when paginating", async () => {
    getProducts.mockResolvedValue({
      products: makeProducts(24),
      hasNextPage: true,
      endCursor: "cursor-xyz",
    })

    await renderPage("snowboard")

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/search?q=snowboard&after=cursor-xyz"
    )
  })

  it("passes the cursor through on a later page", async () => {
    await renderPage("snowboard", "cursor-abc")

    expect(getProducts).toHaveBeenCalledWith({
      first: 24,
      after: "cursor-abc",
      search: "snowboard",
    })
  })

  it("reports when nothing matched", async () => {
    getProducts.mockResolvedValue({
      products: [],
      hasNextPage: false,
      endCursor: null,
    })

    await renderPage("zzzz")

    expect(screen.getByText(/no products matched that search/i)).toBeVisible()
    expect(
      screen.getByText(/try a shorter or more general term/i)
    ).toBeVisible()
  })

  it("keeps a single h1 on the page", async () => {
    await renderPage("snowboard")

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })

  it("degrades when the storefront request fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    getProducts.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))

    await renderPage("snowboard")

    expect(screen.getByLabelText(/search products/i)).toBeInTheDocument()
    expect(screen.getByText(/no products matched that search/i)).toBeVisible()
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })
})
