import { expect, test } from "@playwright/test"

test.describe("shop all page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/products")
  })

  test("renders whether or not the storefront returned products", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "Shop all" })
    ).toBeVisible()

    const cards = page.locator('main a[href^="/products/"]')

    // The page degrades to an empty state without credentials, as CI runs.
    if ((await cards.count()) === 0) {
      await expect(page.getByText(/nothing to show here yet/i)).toBeVisible()
      return
    }

    await expect(cards.first()).toBeVisible()
  })

  test("is reachable from the header nav", async ({ page }) => {
    await page.goto("/")
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Shop all" })
      .click()

    await expect(page).toHaveURL(/\/products$/)
    await expect(
      page.getByRole("heading", { level: 1, name: "Shop all" })
    ).toBeVisible()
  })

  test("paginates forward and back when there is more than one page", async ({
    page,
  }) => {
    const next = page.getByRole("link", { name: "Next page" })

    test.skip((await next.count()) === 0, "storefront has a single page")

    await next.click()

    await expect(page).toHaveURL(/\/products\?after=/)
    await expect(
      page.getByRole("link", { name: "Back to the start" })
    ).toBeVisible()

    await page.getByRole("link", { name: "Back to the start" }).click()

    await expect(page).toHaveURL(/\/products$/)
  })
})
