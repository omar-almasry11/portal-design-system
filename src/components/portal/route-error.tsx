'use client'

import { TriangleAlert } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { EmptyState } from './empty-state'
import { PageShell } from './page-shell'

export type RouteErrorProps = {
  error: Error & { digest?: string }
  /** Next's `reset`: re-renders the segment that failed. */
  reset: () => void
}

/**
 * The error state every route shows when rendering fails — the body of `(portal)/error.tsx`.
 *
 * The API and CMS clients fail soft to empty states, so reaching this means something
 * unexpected, not a missing record (that is `not-found`). The message stays member-facing: the
 * error itself is logged, never shown. `role="alert"` announces
 * the replaced content to screen-reader users, who would otherwise not know the page changed.
 */
export function RouteError({ error, reset }: RouteErrorProps) {
  const t = useTranslations('Primitives.routeError')

  useEffect(() => {
    console.error('[route error]', error.digest ?? '', error)
  }, [error])

  return (
    <PageShell role="alert">
      <Card>
        <CardContent>
          <EmptyState
            icon={TriangleAlert}
            title={t('title')}
            description={t('description')}
            action={<Button onClick={reset}>{t('retry')}</Button>}
          />
        </CardContent>
      </Card>
    </PageShell>
  )
}
