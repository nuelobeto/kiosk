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

describe("shop all page", () => {
  beforeEach(() => {
    getProducts.mockReset()
    getProducts.mockResolvedValue({
      products: makeProducts(6),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("lists the products it was given", async () => {
    await renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Shop all" })
    ).toBeInTheDocument()
    expect(screen.getAllByRole("link", { name: /^Product \d+/ })).toHaveLength(
      6
    )
  })

  it("requests a full page of products", async () => {
    await renderPage()

    expect(getProducts).toHaveBeenCalledWith({ first: 24, after: undefined })
  })

  it("passes the cursor through when paginating", async () => {
    await renderPage("cursor-abc")

    expect(getProducts).toHaveBeenCalledWith({ first: 24, after: "cursor-abc" })
  })

  it("links to the next page with an encoded cursor", async () => {
    getProducts.mockResolvedValue({
      products: makeProducts(24),
      hasNextPage: true,
      endCursor: "eyJsYXN0X2lkIjo0Mn0=",
    })

    await renderPage()

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/products?after=eyJsYXN0X2lkIjo0Mn0%3D"
    )
  })

  it("offers a way back once past the first page", async () => {
    await renderPage("cursor-abc")

    expect(
      screen.getByRole("link", { name: "Back to the start" })
    ).toHaveAttribute("href", "/products")
  })

  it("hides pagination on a single page of results", async () => {
    await renderPage()

    expect(
      screen.queryByRole("navigation", { name: "Pagination" })
    ).not.toBeInTheDocument()
  })

  it("degrades to an empty state when the storefront request fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    getProducts.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))

    await renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Shop all" })
    ).toBeInTheDocument()
    expect(screen.getByText(/nothing to show here yet/i)).toBeInTheDocument()
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })

  it("offers a way back from an empty later page", async () => {
    getProducts.mockResolvedValue({
      products: [],
      hasNextPage: false,
      endCursor: null,
    })

    await renderPage("cursor-abc")

    expect(
      screen.getByRole("link", { name: "Back to the start" })
    ).toHaveAttribute("href", "/products")
  })
})
