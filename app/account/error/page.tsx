import type { Metadata } from "next"
import Link from "next/link"

import { Container } from "@/components/container"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Sign in problem",
}

const REASONS: Record<string, string> = {
  denied: "The sign-in was cancelled before it finished.",
  state:
    "That sign-in link did not match this browser session. Starting again should fix it.",
  expired: "The sign-in took too long and expired. Please try again.",
  exchange:
    "Shopify rejected the sign-in. If this keeps happening, the callback URL may not be registered for this store.",
  unconfigured: "Customer accounts are not configured for this storefront yet.",
}

type PageProps = {
  searchParams: Promise<{ reason?: string }>
}

export default async function AccountErrorPage({ searchParams }: PageProps) {
  const { reason } = await searchParams
  const message =
    (reason && REASONS[reason]) ?? "Something went wrong signing you in."

  return (
    <>
      <Header />
      <main className="min-h-svh pt-16">
        <Container className="py-8 md:py-12">
          <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
            Sign in problem
          </h1>
          <p className="mt-3 max-w-prose text-sm text-muted-foreground">
            {message}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {reason !== "unconfigured" && (
              <a href="/api/auth/login" className={buttonVariants()}>
                Try again
              </a>
            )}
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to the store
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  )
}
