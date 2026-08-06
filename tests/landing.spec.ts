import { expect, test } from "@playwright/test"

test.describe("landing page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
  })

  test("renders the hero and its calls to action", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: /essentials worth keeping/i })
    ).toBeVisible()

    // "Shop all" also appears in the footer, so scope to the hero region.
    const hero = page.getByRole("region", { name: /essentials worth keeping/i })

    await expect(
      hero.getByRole("link", { name: "Shop all", exact: true })
    ).toHaveAttribute("href", "/products")
    await expect(
      hero.getByRole("link", { name: /browse collections/i })
    ).toHaveAttribute("href", "/collections")
  })

  test("shows the value props and newsletter below the hero", async ({
    page,
  }) => {
    await expect(page.getByText("Free shipping", { exact: true })).toBeVisible()
    await expect(
      page.getByRole("heading", { name: /get first look at new drops/i })
    ).toBeVisible()
  })

  test("shows the featured grid when the storefront returns products", async ({
    page,
  }) => {
    const featured = page.getByRole("heading", { name: "Featured" })

    // The page renders without Shopify credentials, and CI has none — there is
    // no grid to assert on in that case.
    test.skip((await featured.count()) === 0, "storefront returned no products")

    await expect(featured).toBeVisible()
    await expect(
      page.getByRole("link", { name: "View all products" })
    ).toHaveAttribute("href", "/products")
  })

  test("header gains a solid background once the page is scrolled", async ({
    page,
  }) => {
    const header = page.locator("header")
    await expect(header).not.toHaveClass(/bg-background\/80/)

    await page.evaluate(() => window.scrollTo(0, 400))

    await expect(header).toHaveClass(/bg-background\/80/)
  })

  test("newsletter rejects an invalid address then accepts a valid one", async ({
    page,
  }) => {
    const email = page.getByLabel(/email address/i)
    const subscribe = page.getByRole("button", { name: /subscribe/i })

    await email.fill("not-an-email")
    await subscribe.click()
    await expect(page.getByText(/enter a valid email address/i)).toBeVisible()

    await email.fill("shopper@example.com")
    await subscribe.click()
    await expect(page.getByText(/you're on the list/i)).toBeVisible()
    await expect(subscribe).toBeHidden()
  })

  test("theme toggle flips the document class", async ({ page }) => {
    const html = page.locator("html")
    const wasDark = await html.evaluate((el) => el.classList.contains("dark"))

    await page.getByRole("button", { name: /toggle theme/i }).click()

    await expect(html).toHaveClass(wasDark ? /light/ : /dark/)
  })
})

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("opens the sheet and navigates from it", async ({ page }) => {
    await page.goto("/")

    // Desktop nav is hidden at this width.
    await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden()

    await page.getByRole("button", { name: /open menu/i }).click()

    const sheet = page.getByRole("dialog")
    await expect(sheet).toBeVisible()
    await expect(sheet.getByRole("link", { name: "Shop all" })).toHaveAttribute(
      "href",
      "/products"
    )
  })
})
