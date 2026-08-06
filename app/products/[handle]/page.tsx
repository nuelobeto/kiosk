import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { ProductGallery } from "@/features/products/components/product-gallery"
import { ProductPurchase } from "@/features/products/components/product-purchase"
import { getProductByHandle } from "@/features/products/services"
import { getProductImages } from "@/features/products/utils"

type PageProps = {
  params: Promise<{ handle: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { handle } = await params
  const product = await getProductByHandle(handle)

  if (!product) return { title: "Product not found" }

  const image = product.featuredImage

  return {
    title: product.title,
    description: product.description.slice(0, 155),
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 155),
      images: image
        ? [{ url: image.url, alt: image.altText ?? product.title }]
        : [],
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { handle } = await params
  const product = await getProductByHandle(handle)

  if (!product) notFound()

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <Container className="py-8 md:py-12">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm">
            <ol className="flex items-center gap-2 text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-foreground"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/products"
                  className="transition-colors hover:text-foreground"
                >
                  Shop
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">
                {product.title}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <ProductGallery
              images={getProductImages(product)}
              productTitle={product.title}
            />

            <div className="lg:py-4">
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance md:text-4xl">
                {product.title}
              </h1>

              <div className="mt-6">
                <ProductPurchase product={product} />
              </div>

              {product.description && (
                <div className="mt-10 border-t pt-8">
                  <h2 className="text-sm font-medium">Details</h2>
                  <p className="mt-3 text-sm text-pretty text-muted-foreground">
                    {product.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  )
}
