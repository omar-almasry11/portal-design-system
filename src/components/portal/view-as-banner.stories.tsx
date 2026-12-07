import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { ViewAsBanner } from './view-as-banner'

/** Twenty minutes from when the story loads, so the end time is in the future. */
const IN_TWENTY_MINUTES = new Date(Date.now() + 20 * 60 * 1000).toISOString()

const meta = {
  title: 'Feedback & Status/ViewAsBanner',
  component: ViewAsBanner,
  parameters: {
    docs: {
      description: {
        component: `Shown on every portal page while a staff member is in a "View as user" session. The portal then
shows the viewed user's pages and menu, read-only, and the server records every page opened.

**Use it for** the "View as user" notice in the portal shell only, with the values the server sends
for the current user. The session is started and stopped in an admin tool, so there is no stop
button; when it ends the page refreshes by itself.

**Don't use it for** any other notice or promotion; use \`Banner\`.

**Accessibility** It has \`role="status"\`, so screen readers announce it without interrupting. The
eye icon is hidden from screen readers, and the end time is shown in the browser's time zone.`,
      },
    },

    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    // It sits at the top of every page during a session.
    a11y: { test: 'error' },
  },
  args: {
    name: 'Jordan Lee',
    company: 'Northwind Travel (100234)',
    expiresAt: IN_TWENTY_MINUTES,
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ViewAsBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const banner = canvas.getByRole('status')
    await expect(banner).toHaveTextContent(
      'You are viewing the portal as Jordan Lee, Northwind Travel (100234).',
    )
    await expect(banner).toHaveTextContent('This session ends at')
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** A viewed user with no company: the name alone. */
export const WithoutCompany: Story = {
  args: { company: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent(
      'You are viewing the portal as Jordan Lee. Read-only',
    )
  },
}

export const French: Story = {
  globals: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    const banner = within(canvasElement).getByRole('status')
    await expect(banner).toHaveTextContent('Vous consultez le portail en tant que Jordan Lee')
    await expect(banner).toHaveTextContent('Cette session se termine à')
  },
}
