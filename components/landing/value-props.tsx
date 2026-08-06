import { CreditCard, Headphones, RotateCcw, Truck } from "lucide-react"

import { Container } from "@/components/container"

const items = [
  {
    icon: Truck,
    title: "Free shipping",
    description: "On every order over $75, delivered in 2–5 days.",
  },
  {
    icon: RotateCcw,
    title: "30-day returns",
    description: "Changed your mind? Send it back, no questions asked.",
  },
  {
    icon: CreditCard,
    title: "Secure checkout",
    description: "Payments processed and protected by Shopify.",
  },
  {
    icon: Headphones,
    title: "Real support",
    description: "Talk to a human, usually within one business day.",
  },
]

export const ValueProps = () => {
  return (
    <section className="border-y bg-muted/40 py-12 md:py-16">
      <Container>
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-3">
              <Icon
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
