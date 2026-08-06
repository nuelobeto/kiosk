import "@testing-library/jest-dom/vitest"

import { cleanup } from "@testing-library/react"
import { afterEach, expect, vi } from "vitest"
import * as axeMatchers from "vitest-axe/matchers"

expect.extend(axeMatchers)

/**
 * The cart context is stubbed globally: almost every page renders the header,
 * which reads it, and those tests are not about the cart. Cart-specific tests
 * call vi.unmock("@/features/cart/context") and import the real provider.
 */
vi.mock("@/features/cart/context", () => ({
  CartProvider: ({ children }: { children: React.ReactNode }) => children,
  useCart: () => ({
    cart: null,
    isLoading: false,
    isUpdating: false,
    isOpen: false,
    openCart: vi.fn(),
    closeCart: vi.fn(),
    addItem: vi.fn(),
    setQuantity: vi.fn(),
  }),
}))

/**
 * The footer is an async server component, which React Testing Library cannot
 * render inside another component's tree. Page tests are not about the footer;
 * footer.test.tsx unmocks this and awaits it directly.
 */
vi.mock("@/components/footer", () => ({
  Footer: () => null,
}))

afterEach(() => {
  cleanup()
})
