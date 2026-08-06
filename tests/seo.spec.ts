import { expect, test, type Page } from "@playwright/test"

const attr = (page: Page, selector: string, name = "content") =>
  page.locator(selector).first().getAttribute(name)

const jsonLd = async (page: Page) => {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()

  return blocks.map((block) => JSON.parse(block) as Record<string, unknown>)
}

test.describe("site metadata", () => {
  test("the landing page carries title, description and og tags", async ({
    page,
  }) => {
    await page.goto("/")

    await expect(page).toHaveTitle(/Kiosk — Modern essentials/)
    expect(await attr(page, 'meta[name="description"]')).toBeTruthy()
    expect(await attr(page, 'meta[property="og:title"]')).toContain("Kiosk")
    expect(await attr(page, 'meta[property="og:type"]')).toBe("website")
    expect(await attr(page, 'meta[property="og:site_name"]')).toBe("Kiosk")
    expect(await attr(page, 'meta[name="twitter:card"]')).toBe(
      "summary_large_image"
    )
  })

  test("an og image is generated and served", async ({ page, request }) => {
    await page.goto("/")

    const image = await attr(page, 'meta[property="og:image"]')
    expect(image).toBeTruthy()

    // og:image is absolute against metadataBase, which is not necessarily the
    // origin under test. Fetch it by path so the test works anywhere.
    const { pathname, search } = new URL(image!)
    const response = await request.get(`${pathname}${search}`)
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("image")
  })

  test("inner pages get the title template", async ({ page }) => {
    await page.goto("/products")

    await expect(page).toHaveTitle("Shop all · Kiosk")
  })

  test("pages declare a canonical url", async ({ page }) => {
    await page.goto("/products")

    const canonical = await attr(page, 'link[rel="canonical"]', "href")
    expect(canonical).toMatch(/\/products$/)
  })

  test("the landing page exposes WebSite structured data", async ({ page }) => {
    await page.goto("/")

    const website = (await jsonLd(page)).find((b) => b["@type"] === "WebSite")

    expect(website).toBeDefined()
    expect(website!.name).toBe("Kiosk")
  })
})

test.describe("robots and sitemap", () => {
  test("robots.txt points at the sitemap and blocks private routes", async ({
    request,
  }) => {
    const response = await request.get("/robots.txt")
    expect(response.status()).toBe(200)

    const body = await response.text()
    expect(body).toContain("Sitemap:")
    expect(body).toContain("/cart")
    expect(body).toContain("/account")
  })

  test("the sitemap is valid xml with the static routes", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml")
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("xml")

    const body = await response.text()
    expect(body).toContain("<urlset")
    for (const route of ["/products", "/new-in", "/collections"]) {
      expect(body).toContain(`${route}</loc>`)
    }
  })

  test("private pages are marked noindex", async ({ page }) => {
    for (const path of ["/cart", "/search"]) {
      await page.goto(path)
      expect(await attr(page, 'meta[name="robots"]')).toContain("noindex")
    }
  })
})

test.describe("product structured data", () => {
  test("a product page emits Product and BreadcrumbList schemas", async ({
    page,
  }) => {
    await page.goto("/")

    const cards = page.locator('main a[href^="/products/"]')
    test.skip((await cards.count()) === 0, "storefront returned no products")

    await cards.first().click()
    await page.waitForURL(/\/products\/.+/)

    const blocks = await jsonLd(page)
    const product = blocks.find((b) => b["@type"] === "Product")
    const crumbs = blocks.find((b) => b["@type"] === "BreadcrumbList")

    expect(product).toBeDefined()
    expect(product!.name).toBeTruthy()
    expect(Array.isArray(product!.offers)).toBe(true)
    expect(crumbs).toBeDefined()

    // The OG image should be the real product photo, not the generated card.
    const ogImage = await attr(page, 'meta[property="og:image"]')
    expect(ogImage).toContain("cdn.shopify.com")
  })

  test("the sitemap lists product urls when the storefront is reachable", async ({
    request,
  }) => {
    const body = await (await request.get("/sitemap.xml")).text()

    test.skip(
      !body.includes("/products/"),
      "storefront returned no products to list"
    )

    expect(body).toMatch(/<loc>[^<]+\/products\/[^<]+<\/loc>/)
  })
})
