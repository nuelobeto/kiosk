import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { FeaturedProducts } from "@/components/landing/featured-products"
import { Hero } from "@/components/landing/hero"
import { Newsletter } from "@/components/landing/newsletter"
import { ShopByCollection } from "@/components/landing/shop-by-collection"
import { ValueProps } from "@/components/landing/value-props"
import { StructuredData } from "@/components/structured-data"
import { loadCollections } from "@/features/collections/load"
import { storeJsonLd } from "@/features/products/structured-data"
import { loadProducts } from "@/features/products/load"
import { Metadata } from "next"

export const metadata: Metadata = {
  // Absolute: the landing page should not read "Kiosk · Kiosk".
  title: { absolute: "Kiosk — Modern essentials, thoughtfully made" },
  description:
    "Shop our latest arrivals. Free shipping over $75 and 30-day returns.",
  alternates: { canonical: "/" },
}

export default async function Page() {
  // Degrades rather than failing: the static sections do not need Shopify.
  const [{ products }, { collections }] = await Promise.all([
    loadProducts({ first: 20, label: "landing" }),
    loadCollections({ first: 6, label: "landing" }),
  ])

  return (
    <>
      <StructuredData data={storeJsonLd()} />
      <Header />
      <main className="pt-16">
        <Hero product={products[0]} />
        <FeaturedProducts products={products.slice(1)} />
        <ShopByCollection collections={collections} />
        <ValueProps />
        <Newsletter />
      </main>
      <Footer />
    </>
  )
}
