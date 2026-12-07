import type { LucideIcon } from 'lucide-react'

/** One entry under a group in the sidebar. */
export type NavChild = {
  label: string
  href: string
  /** Opens in a new tab: a plain anchor, never a prefetching `Link`, announced to screen readers. */
  newTab?: boolean
}

/** One sidebar entry: a link, or a group that opens to show its children. */
export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
  /** Optional expandable sub-nav (a collapsible group in the sidebar). */
  children?: NavChild[]
}

/**
 * Keeps the links to the pages the user may open. The list of allowed addresses comes from the
 * server; this is an exact match of each link's address against it, nothing more.
 *
 * A group keeps only its allowed children and shows when any is allowed. With none, it shows as
 * a plain link if its own page is allowed, and not at all otherwise.
 */
export function visibleNavItems(items: readonly NavItem[], pages: readonly string[]): NavItem[] {
  const allowed = new Set(pages)
  const visible: NavItem[] = []

  for (const item of items) {
    if (!item.children) {
      if (allowed.has(item.href)) visible.push(item)
      continue
    }

    const children = item.children.filter((child) => allowed.has(child.href))
    if (children.length > 0) {
      visible.push({ ...item, children })
    } else if (allowed.has(item.href)) {
      const { label, href, icon } = item
      visible.push({ label, href, icon })
    }
  }

  return visible
}
