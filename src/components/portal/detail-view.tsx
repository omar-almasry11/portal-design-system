import { Fragment, type ReactNode } from 'react'

import { PageShell } from '@/components/portal/page-shell'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { RouteTabs, type RouteTab } from '@/components/ui/route-tabs'

export type DetailBreadcrumb = { label: string; href?: string }

/**
 * Record-detail shell: breadcrumbs + a header (media/logo,
 * eyebrow, title, meta, actions) + optional route-driven sub-tabs, then the
 * active tab's content as children. One shell for partner/offer/event
 * detail pages; pass `readOnly`-driven `actions` for public vs. editable variants.
 */
export function DetailView({
  title,
  eyebrow,
  media,
  meta,
  actions,
  breadcrumbs,
  tabs,
  tabsAriaLabel = 'Detail sections',
  children,
  className,
}: {
  title: string
  eyebrow?: ReactNode
  media?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  breadcrumbs?: DetailBreadcrumb[]
  tabs?: RouteTab[]
  tabsAriaLabel?: string
  children: ReactNode
  className?: string
}) {
  return (
    <PageShell measure="content" className={className}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            {breadcrumbs.map((b, i) => {
              const last = i === breadcrumbs.length - 1
              return (
                <Fragment key={`${b.label}-${i}`}>
                  <BreadcrumbItem>
                    {last || !b.href ? (
                      <BreadcrumbPage>{b.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={b.href}>{b.label}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!last && <BreadcrumbSeparator />}
                </Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>
      )}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          {media && <div className="shrink-0">{media}</div>}
          <div className="min-w-0">
            {eyebrow && <div className="text-muted-foreground text-copy-14">{eyebrow}</div>}
            <h1 className="text-heading-24">{title}</h1>
            {meta && <div className="text-muted-foreground text-copy-14 mt-1">{meta}</div>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </header>

      {tabs && tabs.length > 0 && (
        <RouteTabs tabs={tabs} ariaLabel={tabsAriaLabel} className="mt-6" />
      )}

      <div className="mt-6">{children}</div>
    </PageShell>
  )
}
