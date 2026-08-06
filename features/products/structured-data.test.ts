import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { makeProduct, makeSizedProduct } from "./fixtures"
import { breadcrumbJsonLd, productJsonLd, storeJsonLd } from "./structured-data"

describe("product structured data", () => {
  const original = process.env.NEXT_PUBLIC_SITE_URL

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://kiosk.example"
  })

  afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
    else process.env.NEXT_PUBLIC_SITE_URL = original
  })

  it("describes the product with an absolute url", () => {
    const data = productJsonLd(makeProduct())

    expect(data["@type"]).toBe("Product")
    expect(data.name).toBe("Merino Crew Neck")
    expect(data.url).toBe("https://kiosk.example/products/merino-crew-neck")
  })

  it("emits one offer per variant", () => {
    const offers = productJsonLd(makeSizedProduct()).offers as Record<
      string,
      unknown
    >[]

    expect(offers).toHaveLength(3)
    expect(offers[0].price).toBe("120.00")
    expect(offers[0].priceCurrency).toBe("USD")
    expect(offers[0].name).toBe("S")
  })

  it("marks unavailable variants out of stock", () => {
    const offers = productJsonLd(makeSizedProduct()).offers as Record<
      string,
      unknown
    >[]

    // The fixture's M variant is the sold-out one.
    expect(offers[1].availability).toBe("https://schema.org/OutOfStock")
    expect(offers[2].availability).toBe("https://schema.org/InStock")
  })

  it("falls back to the price range when no variants were queried", () => {
    const offers = productJsonLd(makeProduct()).offers as Record<
      string,
      unknown
    >[]

    expect(offers).toHaveLength(1)
    expect(offers[0].price).toBe("120.00")
  })

  it("omits an empty description rather than emitting a blank field", () => {
    expect(productJsonLd(makeProduct({ description: "" })).description).toBe(
      undefined
    )
  })

  it("drops the placeholder variant name", () => {
    const product = makeProduct({
      variants: {
        edges: [
          {
            node: {
              id: "v1",
              title: "Default Title",
              availableForSale: true,
              price: { amount: "10.00", currencyCode: "USD" },
              compareAtPrice: null,
              selectedOptions: [{ name: "Title", value: "Default Title" }],
            },
          },
        ],
      },
    })

    const offers = productJsonLd(product).offers as Record<string, unknown>[]
    expect(offers[0].name).toBe(undefined)
  })

  it("numbers breadcrumb positions from one", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/products" },
    ])
    const items = data.itemListElement as Record<string, unknown>[]

    expect(items[0]).toMatchObject({
      position: 1,
      name: "Home",
      item: "https://kiosk.example/",
    })
    expect(items[1].position).toBe(2)
  })

  it("advertises the search endpoint on the site schema", () => {
    const action = storeJsonLd().potentialAction as Record<string, unknown>
    const target = action.target as Record<string, unknown>

    expect(target.urlTemplate).toBe(
      "https://kiosk.example/search?q={search_term_string}"
    )
  })
})
