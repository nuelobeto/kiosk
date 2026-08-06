import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

import type { Page } from "@playwright/test"

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]

/**
 * Base UI renders inert 1px focus-guard spans around open popups, and gives
 * them role="button" with no accessible name. WebKit exposes them to axe where
 * Chromium does not. They are library internals, not app markup, so exclude
 * them rather than let them fail the scan on one browser.
 */
const scan = (page: Page) =>
  new AxeBuilder({ page })
    .withTags(TAGS)
    .exclude("[data-base-ui-focus-guard]")
    .analyze()

test.describe("landing page accessibility", () => {
  test("has no violations in the default theme", async ({ page }) => {
    await page.goto("/")

    const results = await scan(page)

    expect(results.violations).toEqual([])
  })

  test("has no violations in dark mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" })
    await page.goto("/")

    const results = await scan(page)

    expect(results.violations).toEqual([])
  })

  test("has no violations with the mobile menu open", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/")
    await page.getByRole("button", { name: /open menu/i }).click()

    // The sheet fades in over 200ms. Scanning mid-fade reports false contrast
    // failures, because axe blends the text against the backdrop.
    await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1")

    const results = await scan(page)

    expect(results.violations).toEqual([])
  })

  test("is operable by keyboard from the header to the first CTA", async ({
    page,
    browserName,
  }) => {
    // Safari only tabs to links when "Full Keyboard Access" is on, which
    // Playwright's WebKit build does not enable.
    test.skip(browserName === "webkit", "WebKit does not tab to links")

    await page.goto("/")

    await page.keyboard.press("Tab")
    await expect(page.locator(":focus")).toBeVisible()

    // Walk forward until the primary hero CTA takes focus. Scoped to the hero
    // because "Shop all" also appears in the header and footer navs.
    const hero = page.getByRole("region", { name: /essentials worth keeping/i })
    const shopAll = hero.getByRole("link", { name: "Shop all", exact: true })

    const focused = () =>
      shopAll.evaluate((el) => el === document.activeElement)

    for (let i = 0; i < 15 && !(await focused()); i++) {
      await page.keyboard.press("Tab")
    }

    await expect(shopAll).toBeFocused()
  })
})
