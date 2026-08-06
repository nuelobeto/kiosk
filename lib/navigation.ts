export type NavLink = {
  label: string
  href: string
}

export type NavGroup = {
  title: string
  links: NavLink[]
}

/** Primary nav, shown in the header and the mobile sheet. */
export const mainNav: NavLink[] = [
  { label: "Shop all", href: "/products" },
  { label: "New in", href: "/collections/new-in" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
]

export const footerNav: NavGroup[] = [
  {
    title: "Shop",
    links: [
      { label: "Shop all", href: "/products" },
      { label: "New in", href: "/collections/new-in" },
      { label: "Collections", href: "/collections" },
      { label: "Gift cards", href: "/products/gift-card" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Journal", href: "/journal" },
      { label: "Stockists", href: "/stockists" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Shipping", href: "/shipping" },
      { label: "Returns", href: "/returns" },
      { label: "FAQ", href: "/faq" },
      { label: "Track order", href: "/orders" },
    ],
  },
]

export const legalNav: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
]
