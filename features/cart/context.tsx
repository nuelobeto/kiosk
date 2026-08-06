"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"

import { addToCart, setLineQuantity } from "./actions"
import type { Cart } from "./types"

type CartContextValue = {
  cart: Cart | null
  /** True until the first hydration fetch settles. */
  isLoading: boolean
  isUpdating: boolean
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (merchandiseId: string, quantity?: number) => Promise<void>
  setQuantity: (lineId: string, quantity: number) => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    let active = true

    fetch("/api/cart")
      .then((res) => res.json())
      .then((data: { cart: Cart | null }) => {
        if (active) setCart(data.cart)
      })
      .catch(() => {
        // A failed hydration just means an empty cart badge; the server is
        // still the source of truth on the next mutation.
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback(async (merchandiseId: string, quantity = 1) => {
    setIsUpdating(true)
    try {
      setCart(await addToCart(merchandiseId, quantity))
      setIsOpen(true)
    } finally {
      setIsUpdating(false)
    }
  }, [])

  const setQuantity = useCallback(async (lineId: string, quantity: number) => {
    setIsUpdating(true)
    try {
      setCart(await setLineQuantity(lineId, quantity))
    } finally {
      setIsUpdating(false)
    }
  }, [])

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isUpdating,
        isOpen,
        openCart,
        closeCart,
        addItem,
        setQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used inside a CartProvider")
  }

  return context
}
