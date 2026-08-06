import Link from "next/link"

import { Container } from "@/components/container"
import { buttonVariants } from "@/components/ui/button"
import { CollectionCard } from "@/features/collections/components/collection-card"
import type { Collection } from "@/features/collections/types"

type ShopByCollectionProps = {
  collections: Collection[]
  limit?: number
}

export const ShopByCollection = ({
  collections,
  limit = 3,
}: ShopByCollectionProps) => {
  const shown = collections.slice(0, limit)

  if (shown.length === 0) return null

  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            Shop by collection
          </h2>
          <Link
            href="/collections"
            aria-label="View all collections"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </Container>
    </section>
  )
}
