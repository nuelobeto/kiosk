import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { FeaturedProducts } from "@/components/landing/featured-products"
import { Hero } from "@/components/landing/hero"
import { Newsletter } from "@/components/landing/newsletter"
import { ValueProps } from "@/components/landing/value-props"
import { loadProducts } from "@/features/products/load"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kiosk — Modern essentials, thoughtfully made",
  description:
    "Shop our latest arrivals. Free shipping over $75 and 30-day returns.",
}

export default async function Page() {
  // Degrades rather than failing: the static sections do not need Shopify.
  const { products } = await loadProducts({ first: 20, label: "landing" })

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
