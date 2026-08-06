"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

import { useCart } from "../context"

type AddToCartButtonProps = {
  /** Variant id. Null when the product has no purchasable variant. */
  merchandiseId: string | null
  available: boolean
}

export const AddToCartButton = ({
  merchandiseId,
  available,
}: AddToCartButtonProps) => {
  const { addItem, isUpdating } = useCart()
  const [error, setError] = useState<string | null>(null)

  const disabled = !available || !merchandiseId || isUpdating

  const handleClick = async () => {
    if (!merchandiseId) return

    setError(null)
    try {
      await addItem(merchandiseId)
    } catch {
      setError("Could not add that to your cart. Please try again.")
    }
  }

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        className="w-full px-4"
        disabled={disabled}
        onClick={handleClick}
      >
        {!available ? "Sold out" : isUpdating ? "Adding…" : "Add to cart"}
      </Button>
      {error && (
        <p role="alert" className="text-center text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
