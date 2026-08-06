import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

import type { Collection } from "../types"

type CollectionCardProps = {
  collection: Collection
  priority?: boolean
  className?: string
}

export const CollectionCard = ({
  collection,
  priority,
  className,
}: CollectionCardProps) => {
  return (
    <Link
      href={`/collections/${collection.handle}`}
      className={cn("group block", className)}
    >
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl border bg-muted">
        {collection.image ? (
          <Image
            src={collection.image.url}
            alt={collection.image.altText ?? collection.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-foreground/75">
            No image
          </div>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <h3 className="text-sm font-medium">{collection.title}</h3>
        {collection.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {collection.description}
          </p>
        )}
      </div>
    </Link>
  )
}
