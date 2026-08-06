import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { FeaturedProducts } from "@/components/landing/featured-products"
import { Hero } from "@/components/landing/hero"
import { Newsletter } from "@/components/landing/newsletter"
import { ValueProps } from "@/components/landing/value-props"
import { getProducts } from "@/features/products/services"
import type { Product } from "@/features/products/types"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kiosk — Modern essentials, thoughtfully made",
  description:
    "Shop our latest arrivals. Free shipping over $75 and 30-day returns.",
}

/**
 * The static sections of this page do not depend on Shopify, so a storefront
 * outage — or a CI build with no credentials — degrades to a product-less page
 * instead of failing the render. Logged, not swallowed silently.
 */
async function loadProducts(): Promise<Product[]> {
  try {
    const { products } = await getProducts(20)
    return products
  } catch (error) {
    console.error("[landing] could not load products from Shopify:", error)
    return []
  }
}

export default async function Page() {
  const products = await loadProducts()

  return (
    <>
      <Header />
      <main className="pt-16">
        <Hero product={products[0]} />
        <FeaturedProducts products={products.slice(1)} />
        <ValueProps />
        <Newsletter />
      </main>
      <Footer />
    </>
  )
}
