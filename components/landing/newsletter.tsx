"use client"

import { useState } from "react"
import { z } from "zod"

import { Container } from "@/components/container"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const emailSchema = z.string().email("Enter a valid email address")

type Status = "idle" | "submitting" | "success"

export const Newsletter = () => {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>("idle")

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) {
      setError(parsed.error.issues[0].message)
      return
    }

    setError(null)
    setStatus("submitting")

    // TODO: POST to the marketing provider (Klaviyo, Shopify customer create, etc.)
    await new Promise((resolve) => setTimeout(resolve, 400))

    setStatus("success")
    setEmail("")
  }

  return (
    <section className="py-16 md:py-24">
      <Container className="max-w-xl text-center">
        <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
          Get first look at new drops
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          One email a month. New arrivals, restocks, and the occasional
          discount.
        </p>

        {status === "success" ? (
          <p role="status" className="mt-8 text-sm font-medium">
            You&apos;re on the list. Check your inbox to confirm.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <div className="flex-1 text-left">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "newsletter-error" : undefined}
              />
              {error && (
                <p
                  id="newsletter-error"
                  className="mt-1.5 text-xs text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" disabled={status === "submitting"}>
              {status === "submitting" ? "Subscribing…" : "Subscribe"}
            </Button>
          </form>
        )}
      </Container>
    </section>
  )
}
