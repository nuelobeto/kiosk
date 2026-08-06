import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { axe } from "vitest-axe"

import { makeProducts } from "@/features/products/fixtures"

const getProducts = vi.fn()

vi.mock("@/features/products/services", () => ({
  getProducts: (...args: unknown[]) => getProducts(...args),
}))

const { default: Page } = await import("./page")

describe("landing page accessibility", () => {
  beforeEach(() => {
    getProducts.mockReset()
    getProducts.mockResolvedValue({
      products: makeProducts(9),
      hasNextPage: false,
      endCursor: null,
    })
  })

  it("has no axe violations", async () => {
    const { container } = render(await Page())

    expect(await axe(container)).toHaveNoViolations()
  })

  it("has no axe violations while the newsletter shows a validation error", async () => {
    const user = userEvent.setup()
    const { container } = render(await Page())

    await user.type(screen.getByLabelText(/email address/i), "nope")
    await user.click(screen.getByRole("button", { name: /subscribe/i }))
    await screen.findByText(/enter a valid email address/i)

    expect(await axe(container)).toHaveNoViolations()
  })

  it("exposes exactly one level-1 heading", async () => {
    render(await Page())

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })
})
