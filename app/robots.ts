import type { MetadataRoute } from "next"

import { absoluteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Per-shopper or low-value pages. These also carry noindex directly.
      disallow: ["/api/", "/cart", "/account", "/search"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
