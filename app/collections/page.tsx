import type { Metadata } from "next"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { CollectionCard } from "@/features/collections/components/collection-card"
import { loadCollections } from "@/features/collections/load"

export const metadata: Metadata = {
  title: "Collections",
  description: "Browse the range by collection.",
  alternates: { canonical: "/collections" },
  openGraph: {
    title: "Collections",
    description: "Browse the range by collection.",
    url: "/collections",
  },
}

export default async function CollectionsPage() {
  const { collections } = await loadCollections()

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <Container className="py-8 md:py-12">
          <div className="max-w-xl">
            <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
              Collections
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Curated groupings, from the whole range down to a single drop.
            </p>
          </div>

          {collections.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((collection, i) => (
                <CollectionCard
                  key={collection.id}
                  collection={collection}
                  priority={i < 3}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed py-16 text-center">
              <p className="text-sm font-medium">No collections yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Collections will appear here once the store has some.
              </p>
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </>
  )
}
