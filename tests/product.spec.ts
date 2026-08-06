import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

/**
 * Every test here needs a real storefront: the PDP fetches per request, so
 * without credentials it errors rather than degrading like the landing page.
 * CI runs without them, so skip rather than fail.
 */
async function requireStorefront(page: Page) {
  await page.goto("/")

  // Scoped to main: the footer links to /products/gift-card unconditionally,
  // which would mask an empty storefront.
  const cards = page.locator('main a[href^="/products/"]')
  test.skip((await cards.count()) === 0, "storefront returned no products")

  return cards
}

async function openFirstProduct(page: Page): Promise<string> {
  const cards = await requireStorefront(page)

  await cards.first().click()
  await page.waitForURL(/\/products\/.+/)

  return (await page.getByRole("heading", { level: 1 }).textContent()) ?? ""
}

test.describe("product detail page", () => {
  test("opens from the landing page and shows the product", async ({
    page,
  }) => {
    const title = await openFirstProduct(page)

    expect(title.trim()).not.toBe("")

    // Either state is valid depending on the store's stock.
    await expect(
      page.getByRole("button", { name: /add to cart|sold out/i })
    ).toBeVisible()
  })

  test("shows a breadcrumb ending on the current product", async ({ page }) => {
    const title = await openFirstProduct(page)

    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" })
    await expect(
      breadcrumb.getByRole("link", { name: "Home" })
    ).toHaveAttribute("href", "/")
    await expect(
      breadcrumb.getByText(title.trim(), { exact: true })
    ).toBeVisible()
  })

  test("returns 404 for an unknown handle", async ({ page }) => {
    await requireStorefront(page)

    const response = await page.goto("/products/not-a-real-product-handle")

    expect(response?.status()).toBe(404)
  })

  test("has no axe violations", async ({ page }) => {
    await openFirstProduct(page)

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("[data-base-ui-focus-guard]")
      .analyze()

    expect(results.violations).toEqual([])
  })
})
