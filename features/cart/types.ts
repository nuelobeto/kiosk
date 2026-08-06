import type { Image, Money } from "@/features/products/types"

export type CartMerchandise = {
  id: string
  title: string
  price: Money
  image: Image | null
  selectedOptions: { name: string; value: string }[]
  product: {
    title: string
    handle: string
  }
}

export type CartLine = {
  id: string
  quantity: number
  cost: { totalAmount: Money }
  merchandise: CartMerchandise
}

export type Cart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  cost: {
    subtotalAmount: Money
    totalAmount: Money
  }
  lines: CartLine[]
}

type RawCart = Omit<Cart, "lines"> & {
  lines: { edges: { node: CartLine }[] }
}

export type CartResponse = { cart: RawCart | null }
export type CartCreateResponse = {
  cartCreate: { cart: RawCart | null; userErrors: CartUserError[] }
}
export type CartLinesAddResponse = {
  cartLinesAdd: { cart: RawCart | null; userErrors: CartUserError[] }
}
export type CartLinesUpdateResponse = {
  cartLinesUpdate: { cart: RawCart | null; userErrors: CartUserError[] }
}
export type CartLinesRemoveResponse = {
  cartLinesRemove: { cart: RawCart | null; userErrors: CartUserError[] }
}

export type CartUserError = {
  field: string[] | null
  message: string
}

export { type RawCart }
