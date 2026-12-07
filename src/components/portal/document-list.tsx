import type { ReactNode } from 'react'
import { Download, FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'
import { EmptyState } from './empty-state'

export type DocumentListItem = {
  id: string
  name: string
  href: string
  meta?: string
  typeLabel?: string
  /** Optional management control. When omitted, a download affordance is shown. */
  action?: ReactNode
}

/** Downloadable record documents with a compact, reusable detail-page layout. */
export function DocumentList({
  documents,
  emptyTitle = 'No documents available',
  className,
}: {
  documents: DocumentListItem[]
  emptyTitle?: string
  className?: string
}) {
  const t = useTranslations('Primitives.documents')
  if (documents.length === 0) {
    return <EmptyState icon={FileText} title={emptyTitle} className={className} />
  }

  return (
    <ul className={cn('divide-y rounded-xl border', className)}>
      {documents.map((document) => (
        <li
          key={document.id}
          className="hover:bg-surface-hover flex items-center gap-3 rounded-xl p-4 transition-colors"
        >
          <a
            href={document.href}
            className="focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2"
          >
            <span className="bg-secondary text-secondary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg">
              <FileText className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-copy-14 block truncate font-semibold">{document.name}</span>
              <span className="text-muted-foreground text-copy-14 mt-0.5 flex flex-wrap gap-x-2">
                {document.typeLabel && <span>{document.typeLabel}</span>}
                {document.meta && <span>{document.meta}</span>}
              </span>
            </span>
          </a>
          {document.action ?? (
            <a
              href={document.href}
              aria-label={t('download', { name: document.name })}
              className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 flex size-9 shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2"
            >
              <Download className="size-5" aria-hidden="true" />
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
