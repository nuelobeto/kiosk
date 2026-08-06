import { describe, expect, it } from "vitest"

import { codeChallengeFrom, randomToken } from "./pkce"

describe("pkce", () => {
  it("produces url-safe tokens with no padding", () => {
    for (let i = 0; i < 20; i++) {
      expect(randomToken()).toMatch(/^[A-Za-z0-9_-]+$/)
    }
  })

  it("produces a different token each call", () => {
    const seen = new Set(Array.from({ length: 50 }, () => randomToken()))

    expect(seen.size).toBe(50)
  })

  it("matches the RFC 7636 S256 test vector", async () => {
    // From RFC 7636 appendix B, so a wrong base64url encoding is caught.
    const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"

    expect(await codeChallengeFrom(verifier)).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"
    )
  })

  it("is deterministic for a given verifier", async () => {
    const verifier = randomToken()

    expect(await codeChallengeFrom(verifier)).toBe(
      await codeChallengeFrom(verifier)
    )
  })

  it("gives different challenges for different verifiers", async () => {
    expect(await codeChallengeFrom(randomToken())).not.toBe(
      await codeChallengeFrom(randomToken())
    )
  })
})
