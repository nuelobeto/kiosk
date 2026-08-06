import { customerAccountClient } from "@/lib/shopify/customer-account"
import type { Money } from "@/features/products/types"

import { GET_CUSTOMER, GET_CUSTOMER_ORDERS } from "./queries"

export type Customer = {
  id: string
  firstName: string | null
  lastName: string | null
  emailAddress: { emailAddress: string | null } | null
}

export type CustomerOrder = {
  id: string
  number: number
  processedAt: string
  financialStatus: string | null
  totalPrice: Money
}

type CustomerResponse = { customer: Customer | null }
type OrdersResponse = {
  customer: { orders: { edges: { node: CustomerOrder }[] } } | null
}

export async function getCustomer(
  accessToken: string
): Promise<Customer | null> {
  const data = await customerAccountClient<CustomerResponse>({
    query: GET_CUSTOMER,
    accessToken,
  })

  return data.customer
}

export async function getCustomerOrders(
  accessToken: string,
  first = 10
): Promise<CustomerOrder[]> {
  const data = await customerAccountClient<OrdersResponse>({
    query: GET_CUSTOMER_ORDERS,
    variables: { first },
    accessToken,
  })

  return data.customer?.orders.edges.map((e) => e.node) ?? []
}
