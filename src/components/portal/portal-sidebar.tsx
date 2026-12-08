'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { MorphExpandIcon } from '@/components/ui/morph-expand-icon'
import { visibleNavItems, type NavItem } from '@/lib/nav'
import { resolveActiveHref } from '@/lib/route-tabs'
import { EnsembleMonogram, MemberPortalLogo } from './logo'

/**
 * Full wordmark at `md` and up; the compact mark only below `md`, where the sidebar collapses
 * behind the menu button and horizontal space is genuinely constrained.
 *
 * Links to `href`, the user's landing page; with none, the logo is shown without a link.
 */
export function PortalLogo({ className, href }: { className?: string; href?: string }) {
  const t = useTranslations('Shell')
  const marks = (
    <>
      {/* Color is inherited from the parent's text color (currentColor). */}
      <MemberPortalLogo aria-hidden className="w-logo-wordmark hidden h-auto md:block" />
      <EnsembleMonogram aria-hidden className="h-logo-mark w-auto md:hidden" />
    </>
  )

  if (!href) {
    return <span className={cn('flex items-center px-2 py-1', className)}>{marks}</span>
  }

  return (
    <Link
      href={href}
      className={cn('flex items-center px-2 py-1', className)}
      aria-label={t('logoHome')}
    >
      {marks}
    </Link>
  )
}

// Hover uses the neutral surface; active and open states use the orange accent.
const navLinkClass = (active: boolean) =>
  cn(
    'group focus-visible:ring-sidebar-ring focus-visible:ring-offset-background data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground flex items-center gap-3 rounded-md px-3 py-2 text-label-14 whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    active
      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
      : 'text-sidebar-foreground hover:bg-surface-hover hover:text-foreground focus-visible:bg-sidebar-accent focus-visible:text-sidebar-accent-foreground',
  )

const navIconClass = (active: boolean) =>
  cn(
    'size-5 shrink-0 transition-colors',
    active
      ? 'text-sidebar-accent-foreground'
      : 'text-sidebar-foreground/70 group-hover:text-foreground group-focus-visible:text-sidebar-accent-foreground group-data-[state=open]:text-sidebar-accent-foreground group-data-[state=open]:group-hover:text-sidebar-accent-foreground',
  )

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem
  /** Whether this is the current page's link, decided once for the whole list (`SidebarNav`). */
  active: boolean
  onNavigate?: () => void
}) {
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={navLinkClass(active)}
    >
      <Icon className={navIconClass(active)} />
      <span>{item.label}</span>
    </Link>
  )
}

/**
 * Nav item with an expandable sub-nav (Collapsible). One child is current: the one with the
 * longest address the current address sits under, so `/resources` is not left current on
 * `/resources/guides`. A `newTab` child is a plain anchor that opens a new tab, never a
 * prefetching `Link`, and says so to a screen reader.
 */
function NavGroup({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const shell = useTranslations('Shell')
  const pathname = usePathname()
  const Icon = item.icon
  const activeChild = resolveActiveHref(pathname, item.children?.map(({ href }) => href) ?? [])
  const childActive = activeChild !== null
  const active = pathname === item.href || childActive
  // Open state is owned here (not `defaultOpen`) so the chevron can morph with it.
  const [open, setOpen] = useState(childActive)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className={cn(navLinkClass(!!active), 'w-full')}>
        <Icon className={navIconClass(!!active)} />
        <span className="flex-1 text-left">{item.label}</span>
        <MorphExpandIcon expanded={open} className="ml-auto" />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-1 flex flex-col gap-1 pl-8">
        {item.children?.map((child) => {
          const cActive = child.href === activeChild
          const className = cn(
            'focus-visible:ring-sidebar-ring focus-visible:ring-offset-background text-copy-14 rounded-md px-3 py-1.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
            cActive
              ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
              : 'text-sidebar-foreground/80 hover:bg-surface-hover hover:text-foreground focus-visible:bg-sidebar-accent focus-visible:text-sidebar-accent-foreground',
          )
          if (child.newTab) {
            return (
              <a
                key={child.href}
                href={child.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onNavigate}
                aria-current={cActive ? 'page' : undefined}
                className={cn(className, 'inline-flex items-center gap-1.5')}
              >
                {child.label}
                <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                <span className="sr-only">{shell('opensInNewTab')}</span>
              </a>
            )
          }
          return (
            <Link
              key={child.href}
              href={child.href}
              onClick={onNavigate}
              aria-current={cActive ? 'page' : undefined}
              className={className}
            >
              {child.label}
            </Link>
          )
        })}
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Nav list, reused by the desktop sidebar and a mobile sheet. */
type SidebarNavProps = {
  /** The main menu. */
  main: readonly NavItem[]
  /** The help and updates links under the main menu. */
  utility?: readonly NavItem[]
  /**
   * The addresses the user may open, from the server. When given, only links to these are
   * shown; nothing is hidden by a check in the browser.
   */
  pages?: readonly string[]
  onNavigate?: () => void
}

export function SidebarNav({ main, utility = [], pages, onNavigate }: SidebarNavProps) {
  const t = useTranslations('Shell')
  const mainNav = pages ? visibleNavItems(main, pages) : [...main]
  const utilityNav = pages ? visibleNavItems(utility, pages) : [...utility]
  // One current link per list: the plain link with the longest address the current one sits
  // under.
  const pathname = usePathname()
  const plainLinks = [...mainNav, ...utilityNav].filter((item) => !item.children)
  const activeHref = resolveActiveHref(
    pathname,
    plainLinks.map(({ href }) => href),
  )

  return (
    <div className="flex flex-col">
      {/* Two nav landmarks on one page need distinct names (axe `landmark-unique`). */}
      <nav aria-label={t('mainNavigation')} className="flex flex-col gap-1">
        {mainNav.map((item) =>
          item.children ? (
            <NavGroup key={item.href} item={item} onNavigate={onNavigate} />
          ) : (
            <NavLink
              key={item.href}
              item={item}
              active={item.href === activeHref}
              onNavigate={onNavigate}
            />
          ),
        )}
      </nav>
      {/* No empty landmark: a user with no help or updates link gets no second nav. */}
      {utilityNav.length > 0 && (
        <nav
          aria-label={t('utilityNavigation')}
          className="border-sidebar-border mt-4 flex flex-col gap-1 border-t pt-4"
        >
          {utilityNav.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={item.href === activeHref}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      )}
    </div>
  )
}

/** Persistent desktop sidebar (hidden below `md`, where a header shows the menu in a sheet). */
export function PortalSidebar({
  main,
  utility,
  pages,
  landing,
  search,
}: Omit<SidebarNavProps, 'onNavigate'> & {
  /** The user's landing page, which the logo links to. */
  landing?: string
  /** A search box, drawn under the logo. */
  search?: ReactNode
}) {
  return (
    <aside className="border-sidebar-border bg-sidebar text-sidebar-foreground sticky top-0 hidden h-screen w-72 shrink-0 [scrollbar-gutter:stable] flex-col gap-4 overflow-y-auto border-r p-4 md:flex">
      <PortalLogo className="text-brand-ink mb-4" href={landing} />
      {search && <div className="px-2">{search}</div>}
      <SidebarNav main={main} utility={utility} pages={pages} />
    </aside>
  )
}
