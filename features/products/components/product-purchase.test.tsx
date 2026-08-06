import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { axe } from "vitest-axe"

import { makeProduct, makeSizedProduct, makeVariant } from "../fixtures"
import { ProductPurchase } from "./product-purchase"

const size = (value: string) => screen.getByRole("radio", { name: value })

describe("ProductPurchase", () => {
  it("starts on the first in-stock variant", async () => {
    render(<ProductPurchase product={makeSizedProduct()} />)

    expect(size("S")).toBeChecked()
    expect(screen.getByText("$120.00")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeVisible()
  })

  it("updates the price when another size is picked", async () => {
    const user = userEvent.setup()
    render(<ProductPurchase product={makeSizedProduct()} />)

    await user.click(size("L"))

    expect(screen.getByText("$140.00")).toBeInTheDocument()
    expect(screen.queryByText("$120.00")).not.toBeInTheDocument()
  })

  it("shows sold out for an unavailable variant", async () => {
    const user = userEvent.setup()
    render(<ProductPurchase product={makeSizedProduct()} />)

    await user.click(size("M"))

    expect(screen.getByRole("button", { name: "Sold out" })).toBeVisible()
    expect(screen.getByText("$130.00")).toBeInTheDocument()
  })

  it("marks out-of-stock sizes without disabling them", () => {
    render(<ProductPurchase product={makeSizedProduct()} />)

    // Shoppers can still select M to see its price, it is just struck through.
    expect(size("M")).toBeEnabled()
    expect(size("M").closest("label")).toHaveClass("line-through")
    expect(size("L").closest("label")).not.toHaveClass("line-through")
  })

  it("shows a sale price against the variant's compare-at price", () => {
    render(
      <ProductPurchase
        product={makeSizedProduct([
          { value: "S", amount: "90.00", compareAtPrice: "120.00" },
        ])}
      />
    )

    expect(screen.getByText("$90.00")).toBeInTheDocument()
    expect(screen.getByText("$120.00")).toBeInTheDocument()
    expect(screen.getByText("Sale")).toBeInTheDocument()
  })

  it("hides the option picker for a single default-title variant", () => {
    const product = makeProduct({
      variants: { edges: [{ node: makeVariant() }] },
    })

    render(<ProductPurchase product={product} />)

    expect(screen.queryByRole("radio")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeVisible()
  })

  it("falls back to the product-level stock flag with no variants queried", () => {
    render(
      <ProductPurchase product={makeProduct({ availableForSale: false })} />
    )

    expect(screen.getByRole("button", { name: "Sold out" })).toBeVisible()
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <ProductPurchase product={makeSizedProduct()} />
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
