'use client'

import { Suspense } from 'react'

import { useListQueryState } from '@/lib/use-list-query-state'

import { DataPagination } from './data-pagination'

const NO_FILTERS: string[] = []

/**
 * `DataPagination` for a server-rendered list: the page lives in `?page=`, and changing it is a
 * navigation, so the server page renders the next page. For lists that are not a `DataList`.
 */
export function UrlPagination({ page, pageCount }: { page: number; pageCount: number }) {
  return (
    <Suspense fallback={null}>
      <Pager page={page} pageCount={pageCount} />
    </Suspense>
  )
}

function Pager({ page, pageCount }: { page: number; pageCount: number }) {
  const { setPage } = useListQueryState(NO_FILTERS)
  return <DataPagination page={page} pageCount={pageCount} onPageChange={setPage} />
}
