import { expect, test } from "@playwright/test"

test.describe("new in page", () => {
  test("renders whether or not the storefront returned products", async ({
    page,
  }) => {
    await page.goto("/new-in")

    await expect(
      page.getByRole("heading", { level: 1, name: "New in" })
    ).toBeVisible()

    const cards = page.locator('main a[href^="/products/"]')

    // Degrades to an empty state without credentials, as CI runs.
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
      .getByRole("link", { name: "New in" })
      .click()

    await expect(page).toHaveURL(/\/new-in$/)
    await expect(
      page.getByRole("heading", { level: 1, name: "New in" })
    ).toBeVisible()
  })

  test("keeps pagination on its own route", async ({ page }) => {
    await page.goto("/new-in")

    const next = page.getByRole("link", { name: "Next page" })
    test.skip((await next.count()) === 0, "storefront has a single page")

    await next.click()

    await expect(page).toHaveURL(/\/new-in\?after=/)
  })
})
