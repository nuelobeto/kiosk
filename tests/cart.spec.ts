import { expect, test, type Page } from "@playwright/test"

/** Opens the first product on the landing page, or skips without a storefront. */
async function openFirstProduct(page: Page) {
  await page.goto("/")

  const cards = page.locator('main a[href^="/products/"]')
  test.skip((await cards.count()) === 0, "storefront returned no products")

  await cards.first().click()
  await page.waitForURL(/\/products\/.+/)
}

const addToCart = (page: Page) =>
  page.getByRole("button", { name: "Add to cart" })

test.describe("cart", () => {
  test("starts empty", async ({ page }) => {
    await page.goto("/cart")

    await expect(
      page.getByRole("heading", { level: 1, name: "Cart" })
    ).toBeVisible()
    await expect(page.getByText(/your cart is empty/i)).toBeVisible()
  })

  test("the header cart link works before hydration", async ({ page }) => {
    // JS disabled: the button must still navigate rather than do nothing.
    await page.context().addInitScript(() => {})
    await page.goto("/")

    // Scoped to the header: the footer also links to /cart.
    const link = page.getByRole("banner").getByRole("link", { name: /^Cart/ })
    await expect(link).toHaveAttribute("href", "/cart")
  })

  test("adds a product, shows it in the drawer, and reaches checkout", async ({
    page,
  }) => {
    await openFirstProduct(page)

    const button = addToCart(page)
    test.skip((await button.count()) === 0, "first product is sold out")

    const title = await page.getByRole("heading", { level: 1 }).textContent()

    await button.click()

    const drawer = page.getByRole("dialog")
    await expect(drawer).toBeVisible()
    await expect(drawer.getByText(title!.trim())).toBeVisible()
    await expect(
      drawer.getByRole("heading", { name: /Cart \(1\)/ })
    ).toBeVisible()

    // Checkout hands off to Shopify's hosted checkout for this cart.
    await expect(
      drawer.getByRole("link", { name: "Checkout" })
    ).toHaveAttribute("href", /\/cart\/c\//)
  })

  test("quantity changes persist to the cart page", async ({ page }) => {
    await openFirstProduct(page)

    const button = addToCart(page)
    test.skip((await button.count()) === 0, "first product is sold out")

    await button.click()

    const drawer = page.getByRole("dialog")
    await drawer.getByRole("button", { name: /increase quantity/i }).click()
    await expect(
      drawer.getByRole("heading", { name: /Cart \(2\)/ })
    ).toBeVisible()

    await page.goto("/cart")

    await expect(page.getByText("2", { exact: true }).first()).toBeVisible()
    await expect(page.getByRole("link", { name: "Checkout" })).toBeVisible()
  })

  test("the cart survives a page reload", async ({ page }) => {
    await openFirstProduct(page)

    const button = addToCart(page)
    test.skip((await button.count()) === 0, "first product is sold out")

    await button.click()
    await expect(page.getByRole("dialog")).toBeVisible()

    await page.goto("/cart")
    await page.reload()

    await expect(page.getByText(/your cart is empty/i)).toHaveCount(0)
    await expect(page.getByRole("link", { name: "Checkout" })).toBeVisible()
  })

  test("removing the last line empties the cart", async ({ page }) => {
    await openFirstProduct(page)

    const button = addToCart(page)
    test.skip((await button.count()) === 0, "first product is sold out")

    await button.click()
    // Wait for the add to land before navigating, or the cookie may not be set.
    await expect(page.getByRole("dialog")).toBeVisible()

    await page.goto("/cart")

    await page
      .getByRole("button", { name: /remove/i })
      .first()
      .click()

    await expect(page.getByText(/your cart is empty/i)).toBeVisible()
  })
})
