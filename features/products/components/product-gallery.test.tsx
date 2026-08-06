import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import type { Image } from "../types"
import { ProductGallery } from "./product-gallery"

const images: Image[] = [
  { url: "https://cdn.shopify.com/a.jpg", altText: "Front" },
  { url: "https://cdn.shopify.com/b.jpg", altText: "Back" },
]

describe("ProductGallery", () => {
  it("shows the first image with its alt text", () => {
    render(<ProductGallery images={images} productTitle="Merino Crew" />)

    expect(screen.getByAltText("Front")).toBeInTheDocument()
    expect(screen.queryByAltText("Back")).not.toBeInTheDocument()
  })

  it("switches the main image when a thumbnail is chosen", async () => {
    const user = userEvent.setup()
    render(<ProductGallery images={images} productTitle="Merino Crew" />)

    await user.click(screen.getByRole("button", { name: /image 2 of 2/i }))

    expect(screen.getByAltText("Back")).toBeInTheDocument()
    expect(screen.queryByAltText("Front")).not.toBeInTheDocument()
  })

  it("falls back to the product title when an image has no alt text", () => {
    render(
      <ProductGallery
        images={[{ url: "https://cdn.shopify.com/a.jpg", altText: null }]}
        productTitle="Merino Crew"
      />
    )

    expect(screen.getByAltText("Merino Crew")).toBeInTheDocument()
  })

  it("hides thumbnails for a single image", () => {
    render(<ProductGallery images={images.slice(0, 1)} productTitle="Merino" />)

    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("renders a placeholder with no images at all", () => {
    render(<ProductGallery images={[]} productTitle="Merino" />)

    expect(screen.getByText("No image")).toBeInTheDocument()
  })
})
