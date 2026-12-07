import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { getRouter } from '@storybook/nextjs-vite/navigation.mock'
import { expect } from 'storybook/test'

import { UrlPagination } from './url-pagination'

const meta = {
  title: 'Navigation/UrlPagination',
  component: UrlPagination,
  parameters: {
    layout: 'padded',
    nextjs: { appDirectory: true, navigation: { pathname: '/membership-documents' } },
    docs: {
      description: {
        component: `
The pager for a server-rendered list. It shows the page it is given and, on a click, writes the new page to \`?page=\` in the address and navigates, keeping every other query value, so the server renders the next page. Page 1 removes the key. It renders nothing when there is one page.

**Use it for** lists the server pages that are not a \`DataList\`, such as Notifications and Membership documents.

**Don't use it for** a list whose page is held in client state; use \`DataPagination\`. \`DataList\` and \`DataTable\` bring their own pager.

**Accessibility** The same as \`DataPagination\`, which it renders: a \`navigation\` landmark named "pagination", links reached with Tab, \`aria-current="page"\` on the current page, and \`aria-disabled\` on Previous and Next at either end.
        `,
      },
    },
  },
  tags: ['autodocs'],
  args: { page: 1, pageCount: 6 },
} satisfies Meta<typeof UrlPagination>

export default meta
type Story = StoryObj<typeof meta>

/** First page. A click navigates to the same path with the page in the query string. */
export const FirstPage: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: '1' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(canvas.getByRole('link', { name: 'Go to next page' }))
    await expect(getRouter().replace).toHaveBeenLastCalledWith('/membership-documents?page=2', {
      scroll: false,
    })

    await userEvent.click(canvas.getByRole('link', { name: '5' }))
    await expect(getRouter().replace).toHaveBeenLastCalledWith('/membership-documents?page=5', {
      scroll: false,
    })
  },
}

/**
 * Other query values are kept (here the sort order on Notifications), and going back to page 1
 * takes `page` out of the address.
 */
export const KeepsOtherQueryValues: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/notifications', query: { ordering: 'oldest', page: '3' } },
    },
  },
  args: { page: 3, pageCount: 6 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Go to next page' }))
    await expect(getRouter().replace).toHaveBeenLastCalledWith(
      '/notifications?ordering=oldest&page=4',
      { scroll: false },
    )

    await userEvent.click(canvas.getByRole('link', { name: '1' }))
    await expect(getRouter().replace).toHaveBeenLastCalledWith('/notifications?ordering=oldest', {
      scroll: false,
    })
  },
}

/** A long list shows the first, the last and the pages around the current one. */
export const ManyPages: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/membership-documents', query: { page: '14' } },
    },
  },
  args: { page: 14, pageCount: 32 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '14' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getAllByText('More pages')).toHaveLength(2)
  },
}

/** One page: nothing is rendered. */
export const SinglePage: Story = {
  args: { page: 1, pageCount: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull()
  },
}
