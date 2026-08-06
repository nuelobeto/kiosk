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
  { label: "New in", href: "/new-in" },
  { label: "Collections", href: "/collections" },
]

export const footerNav: NavGroup[] = [
  {
    title: "Shop",
    links: [
      { label: "Shop all", href: "/products" },
      { label: "New in", href: "/new-in" },
      { label: "Collections", href: "/collections" },
      { label: "Gift cards", href: "/products/gift-card" },
    ],
  },
]

/**
 * Every destination below exists. Content pages (about, FAQ, returns) are
 * deliberately absent until they are built — a footer full of 404s is worse
 * than a short one. Legal links come from the shop's published policies.
 */
export const accountNav: NavGroup = {
  title: "Your account",
  links: [
    { label: "Sign in", href: "/account" },
    { label: "Cart", href: "/cart" },
    { label: "Search", href: "/search" },
  ],
}
