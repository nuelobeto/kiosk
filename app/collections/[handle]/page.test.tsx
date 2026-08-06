import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeCollection } from "@/features/collections/fixtures"
import { makeProducts } from "@/features/products/fixtures"

// Mocked so the tests never reach the Storefront API.
const getCollectionByHandle = vi.fn()

vi.mock("@/features/collections/services", () => ({
  getCollectionByHandle: (...args: unknown[]) => getCollectionByHandle(...args),
}))

const { default: Page } = await import("./page")

const renderPage = async (handle = "outerwear", after?: string) =>
  render(
    await Page({
      params: Promise.resolve({ handle }),
      searchParams: Promise.resolve({ after }),
    })
  )

describe("collection page", () => {
  beforeEach(() => {
    getCollectionByHandle.mockReset()
    getCollectionByHandle.mockResolvedValue({
      ...makeCollection(),
      products: makeProducts(6),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("renders the collection title, description and products", async () => {
    await renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Outerwear" })
    ).toBeInTheDocument()
    expect(
      screen.getByText("Shells, parkas and mid-layers.")
    ).toBeInTheDocument()
    expect(screen.getAllByRole("link", { name: /^Product \d+/ })).toHaveLength(
      6
    )
  })

  it("requests a full page of products for the handle", async () => {
    await renderPage("outerwear", "cursor-abc")

    expect(getCollectionByHandle).toHaveBeenCalledWith(
      "outerwear",
      24,
      "cursor-abc"
    )
  })

  it("points pagination at the collection's own route", async () => {
    getCollectionByHandle.mockResolvedValue({
      ...makeCollection(),
      products: makeProducts(24),
      hasNextPage: true,
      endCursor: "cursor-xyz",
    })

    await renderPage()

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/collections/outerwear?after=cursor-xyz"
    )
  })

  it("falls back to generated copy when the collection has no description", async () => {
    getCollectionByHandle.mockResolvedValue({
      ...makeCollection({ description: "" }),
      products: makeProducts(2),
      hasNextPage: false,
      endCursor: null,
    })

    await renderPage()

    expect(
      screen.getByText("Everything in the Outerwear collection.")
    ).toBeInTheDocument()
  })

  it("shows an empty state for a collection with no products", async () => {
    getCollectionByHandle.mockResolvedValue({
      ...makeCollection(),
      products: [],
      hasNextPage: false,
      endCursor: null,
    })

    await renderPage()

    expect(
      screen.getByText(/this collection has no products in it yet/i)
    ).toBeInTheDocument()
  })

  it("404s for an unknown handle", async () => {
    getCollectionByHandle.mockResolvedValue(null)

    await expect(renderPage("nope")).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK/)
  })
})
