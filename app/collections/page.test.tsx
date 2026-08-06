import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { makeCollections } from "@/features/collections/fixtures"

// Mocked so the tests never reach the Storefront API.
const getCollections = vi.fn()

vi.mock("@/features/collections/services", () => ({
  getCollections: (...args: unknown[]) => getCollections(...args),
}))

const { default: Page } = await import("./page")

describe("collections index", () => {
  beforeEach(() => {
    getCollections.mockReset()
    getCollections.mockResolvedValue({
      collections: makeCollections(3),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("lists every collection with a link to its page", async () => {
    render(await Page())

    expect(
      screen.getByRole("heading", { level: 1, name: "Collections" })
    ).toBeInTheDocument()

    const links = screen.getAllByRole("link", { name: /^Collection \d+/ })
    expect(links).toHaveLength(3)
    expect(links[0]).toHaveAttribute("href", "/collections/collection-1")
  })

  it("degrades to an empty state when the storefront request fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    getCollections.mockRejectedValue(new Error("Missing SHOPIFY_STORE_DOMAIN"))

    render(await Page())

    expect(
      screen.getByRole("heading", { level: 1, name: "Collections" })
    ).toBeInTheDocument()
    expect(screen.getByText(/no collections yet/i)).toBeInTheDocument()
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })
})
