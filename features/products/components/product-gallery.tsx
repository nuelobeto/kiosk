"use client"

import Image from "next/image"
import { useState } from "react"

import { cn } from "@/lib/utils"

import type { Image as ProductImage } from "../types"

type ProductGalleryProps = {
  images: ProductImage[]
  productTitle: string
}

export const ProductGallery = ({
  images,
  productTitle,
}: ProductGalleryProps) => {
  const [active, setActive] = useState(0)
  const current = images[active]

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
        {current ? (
          <Image
            src={current.url}
            alt={current.altText ?? productTitle}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-foreground/75">
            No image
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-current={index === active}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  index === active
                    ? "ring-2 ring-foreground"
                    : "opacity-70 transition-opacity hover:opacity-100"
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="20vw"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
