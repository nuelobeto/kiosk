import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { ProductListing } from "@/features/products/components/product-listing"
import { loadProducts } from "@/features/products/load"

export const metadata: Metadata = {
  title: "Shop all",
  description: "Browse every piece in the Kiosk range.",
  alternates: { canonical: "/products" },
  openGraph: {
    title: "Shop all",
    description: "Browse every piece in the Kiosk range.",
    url: "/products",
  },
}

type PageProps = {
  searchParams: Promise<{ after?: string }>
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const { after } = await searchParams
  const { products, hasNextPage, endCursor } = await loadProducts({ after })

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <ProductListing
          title="Shop all"
          description="Every piece in the range, newest first."
          products={products}
          hasNextPage={hasNextPage}
          endCursor={endCursor}
          basePath="/products"
          after={after}
        />
      </main>
      <Footer />
    </>
  )
}
