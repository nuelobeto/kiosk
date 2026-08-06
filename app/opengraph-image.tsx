import { ImageResponse } from "next/og"

import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site"

export const alt = `${SITE_NAME} — ${SITE_DESCRIPTION}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// No remote font fetch: it would make the build depend on a third party.
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0a0a0a",
        color: "#fafafa",
        padding: 80,
      }}
    >
      <div style={{ fontSize: 40, letterSpacing: -1, opacity: 0.7 }}>
        {SITE_NAME}
      </div>

      <div
        style={{
          fontSize: 76,
          lineHeight: 1.1,
          letterSpacing: -2,
          maxWidth: 900,
        }}
      >
        Essentials worth keeping
      </div>

      <div style={{ fontSize: 30, opacity: 0.7 }}>
        Free shipping over $75 · 30-day returns
      </div>
    </div>,
    size
  )
}
