/**
 * Secure in production, except when explicitly overridden. WebKit refuses to
 * store Secure cookies over plain HTTP, which is how the e2e suite serves the
 * production build, so the tests set COOKIE_SECURE=false.
 */
export function isSecureCookie(): boolean {
  if (process.env.COOKIE_SECURE) return process.env.COOKIE_SECURE === "true"

  return process.env.NODE_ENV === "production"
}
