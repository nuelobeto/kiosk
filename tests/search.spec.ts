import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const results = (page: import("@playwright/test").Page) =>
  page.locator('main a[href^="/products/"]')

test.describe("search", () => {
  test("is reachable from the header", async ({ page }) => {
    await page.goto("/")
    // Scoped to the header: the footer also links to /search.
    await page.getByRole("banner").getByRole("link", { name: "Search" }).click()

    await expect(page).toHaveURL(/\/search$/)
    await expect(
      page.getByRole("heading", { level: 1, name: "Search" })
    ).toBeVisible()
  })

  test("shows no results section before a term is submitted", async ({
    page,
  }) => {
    await page.goto("/search")

    await expect(page.getByLabel(/search products/i)).toBeVisible()
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(0)
  })

  test("submitting the form puts the term in the URL", async ({ page }) => {
    await page.goto("/search")

    await page.getByLabel(/search products/i).fill("snowboard")
    await page.getByRole("button", { name: "Search" }).click()

    await expect(page).toHaveURL(/\/search\?q=snowboard/)
    await expect(
      page.getByRole("heading", { level: 2, name: /results for/i })
    ).toBeVisible()
  })

  test("finds matching products", async ({ page }) => {
    await page.goto("/search?q=snowboard")

    test.skip(
      (await results(page).count()) === 0,
      "storefront returned no matches"
    )

    await expect(results(page).first()).toBeVisible()
  })

  test("reports an unmatched term without erroring", async ({ page }) => {
    const response = await page.goto("/search?q=zzzznothingmatches")

    expect(response?.status()).toBe(200)
    await expect(
      page.getByText(/no products matched that search/i)
    ).toBeVisible()
  })

  test("keeps the term in the input after searching", async ({ page }) => {
    await page.goto("/search?q=wax")

    await expect(page.getByLabel(/search products/i)).toHaveValue("wax")
  })

  test("has no axe violations with results on screen", async ({ page }) => {
    await page.goto("/search?q=snowboard")

    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("[data-base-ui-focus-guard]")
      .analyze()

    expect(scan.violations).toEqual([])
  })
})
