import { afterEach, beforeEach, describe, expect, it } from "vitest"

import {
  getCustomerAccountConfig,
  isCustomerAccountsConfigured,
} from "./customer-account"

const ENV_KEYS = [
  "SHOPIFY_SHOP_ID",
  "SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID",
  "SHOPIFY_AUTH_REDIRECT_URI",
  "NEXT_PUBLIC_SITE_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
  "SHOPIFY_CUSTOMER_ACCOUNT_API_VERSION",
] as const

describe("customer account config", () => {
  const original: Record<string, string | undefined> = {}

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      original[key] = process.env[key]
      delete process.env[key]
    }
    process.env.SHOPIFY_SHOP_ID = "123456"
    process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID = "client-abc"
  })

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (original[key] === undefined) delete process.env[key]
      else process.env[key] = original[key]
    }
  })

  it("builds the endpoints from the shop id", () => {
    const config = getCustomerAccountConfig()

    expect(config.authorizationEndpoint).toBe(
      "https://shopify.com/authentication/123456/oauth/authorize"
    )
    expect(config.tokenEndpoint).toBe(
      "https://shopify.com/authentication/123456/oauth/token"
    )
    expect(config.logoutEndpoint).toBe(
      "https://shopify.com/authentication/123456/logout"
    )
  })

  it("uses the account api host, not the myshopify domain", () => {
    // The myshopify.com/customer/api form returns the storefront HTML instead.
    expect(getCustomerAccountConfig().graphqlEndpoint).toBe(
      "https://shopify.com/123456/account/customer/api/2026-01/graphql"
    )
  })

  it("honours an explicit redirect uri above everything else", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://ignored.example"
    process.env.SHOPIFY_AUTH_REDIRECT_URI = "https://tunnel.example/cb"

    expect(getCustomerAccountConfig().redirectUri).toBe(
      "https://tunnel.example/cb"
    )
  })

  it("derives the redirect uri from the site url", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://kiosk.example/"

    expect(getCustomerAccountConfig().redirectUri).toBe(
      "https://kiosk.example/api/auth/callback"
    )
  })

  it("falls back to the vercel production url", () => {
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "kiosk.vercel.app"

    expect(getCustomerAccountConfig().redirectUri).toBe(
      "https://kiosk.vercel.app/api/auth/callback"
    )
  })

  it("reports missing configuration instead of throwing", () => {
    delete process.env.SHOPIFY_SHOP_ID

    expect(isCustomerAccountsConfigured()).toBe(false)
    expect(() => getCustomerAccountConfig()).toThrow(/SHOPIFY_SHOP_ID/)
  })

  it("allows pinning the api version", () => {
    process.env.SHOPIFY_CUSTOMER_ACCOUNT_API_VERSION = "2025-10"

    expect(getCustomerAccountConfig().graphqlEndpoint).toContain("/2025-10/")
  })
})
