import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { FeaturedProducts } from "@/components/landing/featured-products"
import { Hero } from "@/components/landing/hero"
import { Newsletter } from "@/components/landing/newsletter"
import { ValueProps } from "@/components/landing/value-props"
import { getProducts } from "@/features/products/services"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kiosk — Modern essentials, thoughtfully made",
  description:
    "Shop our latest arrivals. Free shipping over $75 and 30-day returns.",
}

export default async function Page() {
  const { products } = await getProducts(20)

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
