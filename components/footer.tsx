import Link from "next/link"

import { Container } from "@/components/container"
import { loadCollections } from "@/features/collections/load"
import { loadShop } from "@/features/shop/load"
import { publishedPolicies } from "@/features/shop/services"
import { accountNav, footerNav } from "@/lib/navigation"
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site"

export const Footer = async () => {
  // Both degrade to empty rather than taking the footer down with them.
  const [shop, { collections }] = await Promise.all([
    loadShop(),
    loadCollections({ first: 4, label: "footer" }),
  ])

  const policies = publishedPolicies(shop)
  const groups = [
    ...footerNav,
    ...(collections.length > 0
      ? [
          {
            title: "Collections",
            links: collections.map((collection) => ({
              label: collection.title,
              href: `/collections/${collection.handle}`,
            })),
          },
        ]
      : []),
    accountNav,
  ]

  return (
    <footer className="border-t bg-muted/40">
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="font-heading text-lg font-semibold tracking-tight"
            >
              {shop?.name ?? SITE_NAME}
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              {shop?.description || SITE_DESCRIPTION}
            </p>
          </div>

          {/* Link columns */}
          {groups.map((group) => (
            <nav key={group.title} aria-labelledby={`footer-${group.title}`}>
              <h3 id={`footer-${group.title}`} className="text-sm font-medium">
                {group.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col-reverse gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {shop?.name ?? SITE_NAME}. All rights
            reserved.
          </p>

          {/* Shopify hosts these, and only publishes the ones that are set. */}
          {policies.length > 0 && (
            <ul className="flex flex-wrap items-center gap-4">
              {policies.map((policy) => (
                <li key={policy.url}>
                  <a
                    href={policy.url}
                    className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {policy.title}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </footer>
  )
}
