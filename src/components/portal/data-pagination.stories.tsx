import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn } from 'storybook/test'

import { DataPagination } from './data-pagination'

const meta = {
  title: 'Navigation/DataPagination',
  component: DataPagination,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The portal's pager: Previous, page numbers and Next, counted from 1. Past seven pages it shows the first, the last and those around the current one, with an ellipsis for each gap. It renders nothing when there is only one page.

**Use it for** paging a custom list whose page the parent holds in state. \`DataList\` and \`DataTable\` already include it.

**Don't use it for** a server-rendered list whose page lives in the address; use \`UrlPagination\`, which wraps this pager and navigates.

**Accessibility** A \`navigation\` landmark named "pagination". Each control is a link reached with Tab; the current page has \`aria-current="page"\`. Previous and Next are named "Go to previous page" and "Go to next page" and get \`aria-disabled\` at either end.
        `,
      },
    },
  },
  tags: ['autodocs'],
  args: { page: 1, pageCount: 5, onPageChange: fn() },
  // The parent owns the page: this keeps it in state so the pager can be clicked through.
  render: function Render(args) {
    const [page, setPage] = useState(args.page)
    return (
      <DataPagination
        {...args}
        page={page}
        onPageChange={(next) => {
          setPage(next)
          args.onPageChange(next)
        }}
      />
    )
  },
} satisfies Meta<typeof DataPagination>

export default meta
type Story = StoryObj<typeof meta>

/** Up to seven pages are all listed. On the first page, Previous is disabled. */
export const FewPages: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('navigation', { name: 'pagination' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Go to previous page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await userEvent.click(canvas.getByRole('link', { name: 'Go to next page' }))
    await expect(args.onPageChange).toHaveBeenCalledWith(2)
    await expect(canvas.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(canvas.getByRole('link', { name: '4' }))
    await expect(args.onPageChange).toHaveBeenLastCalledWith(4)
    await expect(canvas.getByRole('link', { name: '4' })).toHaveAttribute('aria-current', 'page')
  },
}

/** More than seven pages: first, last and the neighbours of the current page, with gaps. */
export const ManyPages: Story = {
  args: { page: 12, pageCount: 24 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('More pages')).toHaveLength(2)
    await expect(canvas.getByRole('link', { name: '12' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.queryByRole('link', { name: '5' })).toBeNull()
  },
}

/** Near the start of a long list there is only one gap, before the last page. */
export const ManyPagesAtStart: Story = {
  args: { page: 2, pageCount: 24 },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('More pages')).toHaveLength(1)
  },
}

/** On the last page, Next is disabled and a click on it changes nothing. */
export const LastPage: Story = {
  args: { page: 5, pageCount: 5 },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('link', { name: 'Go to next page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(args.onPageChange).not.toHaveBeenCalled()
  },
}

/** One page: nothing is rendered, so a short list has no pager. */
export const SinglePage: Story = {
  args: { page: 1, pageCount: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull()
  },
}
