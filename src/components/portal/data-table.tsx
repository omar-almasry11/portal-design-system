'use client'

import { useId, useState, type ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

import { ArrowDown, ArrowUp, ChevronsUpDown } from '@/lib/icons/lucide-icon-data'
import { cn } from '@/lib/utils'
import { MorphExpandIcon, MorphStateIcon } from '@/components/ui/morph-expand-icon'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataPagination } from './data-pagination'
import { EmptyState } from './empty-state'

export type DataTableColumn<T> = {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  className?: string
}

export type SortState = { key: string; dir: 'asc' | 'desc' }

/** One group of a grouped table: a heading row that folds its rows away. */
export type DataTableGroup<T> = {
  key: string
  title: ReactNode
  /** Shown beside the title, such as "6 partners". */
  meta?: ReactNode
  rows: T[]
}
export type DataTableStatus = 'loading' | 'error' | 'success'

const alignClass = (align?: 'left' | 'right' | 'center') =>
  align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : undefined

/**
 * Sort affordance for a column header: the neutral up/down chevrons morph into the
 * arrow for the active direction, and that arrow flips when the direction changes.
 */
function SortMorphIcon({ direction }: { direction?: 'asc' | 'desc' }) {
  const icon = direction === 'asc' ? ArrowUp : direction === 'desc' ? ArrowDown : ChevronsUpDown

  return <MorphStateIcon icon={icon} size={14} className={cn(!direction && 'opacity-50')} />
}

/**
 * Tabular sibling of DataList: columns config, sortable
 * headers, the four render states, and the shared DataPagination. Presentational
 * — sorting/paging state is reflected via callbacks; the server does the work.
 *
 * Pass `groups` in place of `rows` for a grouped table: one table with one header, where each
 * group opens with a full-width heading row that folds its rows away. Every group shares the
 * same columns, so they line up from group to group.
 */
export function DataTable<T>({
  columns,
  rows = [],
  groups,
  getRowKey,
  status = 'success',
  sort,
  onSortChange,
  page = 1,
  pageCount = 1,
  onPageChange,
  onRowClick,
  emptyTitle = 'No results found',
  emptyDescription = 'Try adjusting your search or filters.',
  errorTitle = 'Something went wrong',
  skeletonRows = 8,
  className,
}: {
  columns: DataTableColumn<T>[]
  rows?: T[]
  groups?: DataTableGroup<T>[]
  getRowKey: (row: T) => string
  status?: DataTableStatus
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  page?: number
  pageCount?: number
  onPageChange?: (page: number) => void
  onRowClick?: (row: T) => void
  emptyTitle?: string
  emptyDescription?: string
  errorTitle?: string
  skeletonRows?: number
  className?: string
}) {
  const tableId = useId()
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set())
  const toggleGroup = (key: string) =>
    setFolded((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  const isEmpty = groups ? groups.every((group) => group.rows.length === 0) : rows.length === 0

  const renderRow = (row: T) => (
    <TableRow
      key={getRowKey(row)}
      onClick={onRowClick ? () => onRowClick(row) : undefined}
      // A row that can be clicked can be reached and opened from the keyboard too.
      tabIndex={onRowClick ? 0 : undefined}
      onKeyDown={
        onRowClick
          ? (event) => {
              if (event.key !== 'Enter' || event.target !== event.currentTarget) return
              onRowClick(row)
            }
          : undefined
      }
      className={
        onRowClick
          ? 'focus-visible:ring-focus-ring cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset'
          : undefined
      }
    >
      {columns.map((col) => (
        <TableCell key={col.key} className={cn(alignClass(col.align), col.className)}>
          {col.cell(row)}
        </TableCell>
      ))}
    </TableRow>
  )

  const toggleSort = (key: string) => {
    if (!onSortChange) return
    const dir: 'asc' | 'desc' = sort?.key === key && sort.dir === 'asc' ? 'desc' : 'asc'
    onSortChange({ key, dir })
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(alignClass(col.align), col.className)}
                  aria-sort={
                    col.sortable && onSortChange
                      ? sort?.key !== col.key
                        ? 'none'
                        : sort.dir === 'asc'
                          ? 'ascending'
                          : 'descending'
                      : undefined
                  }
                >
                  {col.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="text-brand-ink text-copy-16 hover:text-foreground inline-flex items-center gap-1 transition-colors"
                    >
                      {col.header}
                      <SortMorphIcon direction={sort?.key === col.key ? sort.dir : undefined} />
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {status === 'loading' ? (
              Array.from({ length: skeletonRows }).map((_, r) => (
                <TableRow key={r} className="hover:bg-transparent">
                  {columns.map((col) => (
                    <TableCell key={col.key} className={col.className}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : status === 'error' ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="p-0">
                  <EmptyState
                    icon={TriangleAlert}
                    title={errorTitle}
                    description="Please try again in a moment."
                    className="rounded-none border-0"
                  />
                </TableCell>
              </TableRow>
            ) : isEmpty ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="p-0">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    className="rounded-none border-0"
                  />
                </TableCell>
              </TableRow>
            ) : groups ? null : (
              rows.map(renderRow)
            )}
          </TableBody>
          {status === 'success' &&
            !isEmpty &&
            groups?.map((group, index) => {
              const open = !folded.has(group.key)
              const rowsId = `${tableId}-group-${index}`
              return [
                <TableBody key={`${group.key}-heading`}>
                  <TableRow className="bg-surface-subtle hover:bg-surface-subtle">
                    {/* The rows above end without a border (`TableBody`), so a heading after
                        the first draws the line between groups. */}
                    <TableCell
                      colSpan={columns.length}
                      className={cn('p-0', index > 0 && 'border-t')}
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={rowsId}
                        onClick={() => toggleGroup(group.key)}
                        className="text-label-16 text-foreground hover:bg-surface-hover focus-visible:ring-focus-ring flex w-full items-center gap-2 px-2 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset motion-reduce:transition-none"
                      >
                        <MorphExpandIcon expanded={open} size={16} />
                        {group.title}
                        {group.meta && (
                          <span className="text-muted-foreground text-copy-14">{group.meta}</span>
                        )}
                      </button>
                    </TableCell>
                  </TableRow>
                </TableBody>,
                <TableBody key={`${group.key}-rows`} id={rowsId} hidden={!open}>
                  {group.rows.map(renderRow)}
                </TableBody>,
              ]
            })}
        </Table>
      </div>
      {onPageChange && (
        <DataPagination page={page} pageCount={pageCount} onPageChange={onPageChange} />
      )}
    </div>
  )
}
