/**
 * A ?redirect= value is followed only when it is a page inside this app. Anything that would leave the site
 * (//evil.com, /\evil.com, https://..., javascript:...) or point back at the sign-in pages returns null.
 */
export function safeRedirect(value: string | null): string | null {
  if (!value || !value.startsWith('/')) return null
  let url: URL
  try {
    url = new URL(value, window.location.origin)
  } catch {
    return null
  }
  if (url.origin !== window.location.origin) return null
  if (url.pathname === '/auth' || url.pathname.startsWith('/auth/')) return null
  return url.pathname + url.search + url.hash
}
