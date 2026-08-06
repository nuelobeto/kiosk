import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { buttonVariants } from "@/components/ui/button"
import { isSessionExpired, readSession } from "@/features/account/cookies"
import {
  getCustomer,
  getCustomerOrders,
  type CustomerOrder,
} from "@/features/account/services"
import { formatPrice } from "@/features/products/utils"

export const metadata: Metadata = {
  title: "Account",
  description: "Your account and order history.",
  robots: { index: false, follow: false },
}

// Reads the session cookie, so there is nothing to prerender.
export const dynamic = "force-dynamic"

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(iso)
  )

export default async function AccountPage() {
  const session = await readSession()

  // Expired tokens go through the login route, which refreshes silently when
  // it can and only shows Shopify's form when it cannot.
  if (!session || isSessionExpired(session)) {
    redirect("/api/auth/login?returnTo=/account")
  }

  const customer = await getCustomer(session.accessToken)

  if (!customer) {
    redirect("/api/auth/login?returnTo=/account")
  }

  // Orders are secondary: a failure here should not cost the whole page.
  let orders: CustomerOrder[] = []
  let ordersFailed = false

  try {
    orders = await getCustomerOrders(session.accessToken)
  } catch (error) {
    console.error("[account] could not load orders:", error)
    ordersFailed = true
  }

  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ")

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <Container className="py-8 md:py-12">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
                {name ? `Hello, ${name}` : "Your account"}
              </h1>
              {customer.emailAddress?.emailAddress && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {customer.emailAddress.emailAddress}
                </p>
              )}
            </div>

            <a
              href="/api/auth/logout"
              className={buttonVariants({ variant: "outline" })}
            >
              Sign out
            </a>
          </div>

          <section className="mt-12">
            <h2 className="text-sm font-medium">Order history</h2>

            {ordersFailed ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Your orders could not be loaded right now. Please try again
                later.
              </p>
            ) : orders.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed py-16 text-center">
                <p className="text-sm font-medium">No orders yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Anything you buy will show up here.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y rounded-2xl border">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        Order #{order.number}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {formatDate(order.processedAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{formatPrice(order.totalPrice)}</p>
                      {order.financialStatus && (
                        <p className="mt-0.5 text-xs text-muted-foreground capitalize">
                          {order.financialStatus.toLowerCase()}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Container>
      </main>
      <Footer />
    </>
  )
}
