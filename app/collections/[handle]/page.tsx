import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { getCollectionByHandle } from "@/features/collections/services"
import { ProductListing } from "@/features/products/components/product-listing"
import { PAGE_SIZE } from "@/features/products/load"

type PageProps = {
  params: Promise<{ handle: string }>
  searchParams: Promise<{ after?: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { handle } = await params
  const collection = await getCollectionByHandle(handle, 1)

  if (!collection) return { title: "Collection not found" }

  const description =
    collection.description.slice(0, 155) ||
    `Shop the ${collection.title} collection.`
  const path = `/collections/${handle}`

  return {
    title: collection.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: collection.title,
      description,
      url: path,
      images: collection.image
        ? [{ url: collection.image.url, alt: collection.title }]
        : undefined,
    },
  }
}

export default async function CollectionPage({
  params,
  searchParams,
}: PageProps) {
  const [{ handle }, { after }] = await Promise.all([params, searchParams])
  const collection = await getCollectionByHandle(handle, PAGE_SIZE, after)

  if (!collection) notFound()

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <ProductListing
          title={collection.title}
          description={
            collection.description ||
            `Everything in the ${collection.title} collection.`
          }
          products={collection.products}
          hasNextPage={collection.hasNextPage}
          endCursor={collection.endCursor}
          basePath={`/collections/${handle}`}
          after={after}
          emptyMessage="This collection has no products in it yet."
        />
      </main>
      <Footer />
    </>
  )
}
