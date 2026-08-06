import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

const tiles = (page: Page) => page.locator('main a[href^="/collections/"]')

test.describe("collections index", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/collections")
  })

  test("renders whether or not the storefront returned collections", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "Collections" })
    ).toBeVisible()

    // Degrades to an empty state without credentials, as CI runs.
    if ((await tiles(page).count()) === 0) {
      await expect(page.getByText(/no collections yet/i)).toBeVisible()
      return
    }

    await expect(tiles(page).first()).toBeVisible()
  })

  test("is reachable from the header nav", async ({ page }) => {
    await page.goto("/")
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Collections" })
      .click()

    await expect(page).toHaveURL(/\/collections$/)
  })

  test("opens a collection and lists its products", async ({ page }) => {
    test.skip(
      (await tiles(page).count()) === 0,
      "storefront has no collections"
    )

    await tiles(page).first().click()
    await page.waitForURL(/\/collections\/.+/)

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  })

  test("404s for an unknown collection handle", async ({ page }) => {
    test.skip(
      (await tiles(page).count()) === 0,
      "storefront has no collections"
    )

    const response = await page.goto("/collections/not-a-real-collection")

    expect(response?.status()).toBe(404)
  })

  test("has no axe violations", async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("[data-base-ui-focus-guard]")
      .analyze()

    expect(results.violations).toEqual([])
  })
})

test.describe("landing page collections", () => {
  test("links from the shop-by-collection section", async ({ page }) => {
    await page.goto("/")

    const section = page.locator("section", {
      has: page.getByRole("heading", { name: "Shop by collection" }),
    })

    test.skip((await section.count()) === 0, "storefront has no collections")

    await expect(
      section.getByRole("link", { name: "View all collections" })
    ).toHaveAttribute("href", "/collections")

    await section.locator('a[href^="/collections/"]').first().click()
    await expect(page).toHaveURL(/\/collections\/.+/)
  })
})
