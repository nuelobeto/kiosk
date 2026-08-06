"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Search, User } from "lucide-react"

import { Container } from "@/components/container"
import { MobileNav } from "@/components/mobile-nav"
import { ThemeToggle } from "@/components/theme-toggle"
import { CartButton } from "@/features/cart/components/cart-button"
import { buttonVariants } from "@/components/ui/button"
import { mainNav } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export const Header = () => {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed top-0 left-0 z-50 w-full transition-all duration-300",
        scrolled && "border-b bg-background/80 backdrop-blur-md"
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        {/* Sidebar menu and logo */}
        <div className="flex items-center gap-1 md:gap-0">
          <div className="md:hidden">
            <MobileNav />
          </div>
          <Link
            href="/"
            className="font-heading text-lg font-semibold tracking-tight"
          >
            Kiosk
          </Link>
        </div>

        {/* Navbar */}
        <nav
          aria-label="Main"
          className="hidden md:flex md:items-center md:gap-1"
        >
          {mainNav.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                pathname === link.href && "text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Cart, etc */}
        <div className="flex items-center gap-0.5">
          <Link
            href="/search"
            aria-label="Search"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <Search />
          </Link>
          <Link
            href="/account"
            aria-label="Account"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <User />
          </Link>
          <ThemeToggle />
          <CartButton />
        </div>
      </Container>
    </header>
  )
}
