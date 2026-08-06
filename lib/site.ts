export const SITE_NAME = "Kiosk"

export const SITE_DESCRIPTION =
  "Modern essentials, thoughtfully made and built to outlast the season."

/**
 * Absolute base URL for canonicals, Open Graph tags and the sitemap. Metadata
 * needs absolute URLs, so a wrong value here silently breaks link previews.
 */
export function getSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")

  return url.replace(/\/$/, "")
}

export function absoluteUrl(path = "/"): string {
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`
}
