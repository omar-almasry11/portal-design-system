/**
 * A single route-driven tab: a label plus the absolute route it links to.
 * Each tab is a real URL/page, so tabs are deep-linkable and server-rendered.
 */
export type RouteTab = {
  label: string
  href: string
}

function stripTrailingSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

/**
 * Resolve which tab href is "active" for the current pathname.
 *
 * Active = the tab whose href is the longest one that matches the pathname
 * exactly or as a segment-boundary prefix. Using the longest match means an
 * index tab (`/cruise`) is not left active on a child route (`/cruise/hosted`),
 * and a deep child (`/cruise/hosted/details`) still lights up its nearest tab
 * (`/cruise/hosted`). The original href string is returned (not a normalized
 * copy) so callers can compare it directly against a tab's `href`.
 *
 * Returns null when no tab matches.
 */
export function resolveActiveHref(pathname: string, hrefs: string[]): string | null {
  const current = stripTrailingSlash(pathname)
  let best: string | null = null
  let bestLength = -1

  for (const href of hrefs) {
    const normalized = stripTrailingSlash(href)
    const isMatch = current === normalized || current.startsWith(`${normalized}/`)
    if (isMatch && normalized.length > bestLength) {
      best = href
      bestLength = normalized.length
    }
  }

  return best
}
