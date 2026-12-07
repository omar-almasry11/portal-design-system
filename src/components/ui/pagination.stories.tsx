import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from './pagination'

/** The pages to show around the current one, with gaps for the rest. */
function pagesAround(page: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const pages: (number | 'gap')[] = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(total - 1, page + 1)
  if (start > 2) pages.push('gap')
  for (let index = start; index <= end; index++) pages.push(index)
  if (end < total - 1) pages.push('gap')
  pages.push(total)
  return pages
}

const disabledClassName = 'pointer-events-none opacity-50'

function Pager({ start, pageCount }: { start: number; pageCount: number }) {
  const [page, setPage] = useState(start)
  const go = (next: number) => (event: React.MouseEvent) => {
    event.preventDefault()
    if (next >= 1 && next <= pageCount) setPage(next)
  }
  return (
    <Pagination aria-label="Partner offers pages">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            aria-disabled={page <= 1}
            className={page <= 1 ? disabledClassName : undefined}
            onClick={go(page - 1)}
          />
        </PaginationItem>
        {pagesAround(page, pageCount).map((entry, index) =>
          entry === 'gap' ? (
            <PaginationItem key={`gap-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={entry}>
              <PaginationLink
                href="#"
                aria-label={`Page ${entry}`}
                isActive={entry === page}
                onClick={go(entry)}
              >
                {entry}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext
            href="#"
            aria-disabled={page >= pageCount}
            className={page >= pageCount ? disabledClassName : undefined}
            onClick={go(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  subcomponents: {
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationPrevious,
    PaginationNext,
    PaginationEllipsis,
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
The row of page links under a long list: previous, the page numbers, next. In the portal it is drawn by \`DataPagination\`, the pager that \`DataTable\` and \`DataList\` share.

**Use it for** a pager with a layout the shared ones cannot give. The parts only draw the links: the page decides which numbers to show.

**Don't use it for** the pager of a list or table (use \`DataPagination\`, or \`UrlPagination\` when the page number lives in the address).

**Accessibility** It is a \`nav\` landmark named "pagination" unless \`aria-label\` says more. The current page link carries \`aria-current="page"\`, and the previous and next links are named "Go to previous page" and "Go to next page". The ellipsis is hidden from assistive technology. At either end, set \`aria-disabled\` on the link yourself.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

/** A few pages, all shown. Choosing a page makes it the current one. */
export const Default: Story = {
  render: () => <Pager start={1} pageCount={5} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('navigation', { name: 'Partner offers pages' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await userEvent.click(canvas.getByRole('link', { name: 'Page 3' }))
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page'),
    )
    await expect(canvas.getByRole('link', { name: 'Page 1' })).not.toHaveAttribute('aria-current')

    await userEvent.click(canvas.getByRole('link', { name: 'Go to next page' }))
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Page 4' })).toHaveAttribute('aria-current', 'page'),
    )
  },
}

/** On the first page there is nothing before it, so Previous is disabled. */
export const FirstPage: Story = {
  render: () => <Pager start={1} pageCount={12} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Go to previous page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(canvas.getByRole('link', { name: 'Go to next page' })).toHaveAttribute(
      'aria-disabled',
      'false',
    )
  },
}

/** In the middle of many pages, `PaginationEllipsis` stands in for the pages left out. */
export const ManyPages: Story = {
  render: () => <Pager start={6} pageCount={12} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('link', { name: 'Page 6' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(canvas.queryByRole('link', { name: 'Page 3' })).toBeNull()
    await expect(canvasElement.querySelectorAll('[data-slot="pagination-ellipsis"]')).toHaveLength(
      2,
    )
  },
}

/** On the last page Next is disabled. */
export const LastPage: Story = {
  render: () => <Pager start={12} pageCount={12} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Go to next page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  },
}

/** On a phone Previous and Next keep their arrows and drop their words. */
export const OnAPhone: Story = {
  render: () => <Pager start={2} pageCount={12} />,
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Go to next page' })).toBeVisible()
  },
}
