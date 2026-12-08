import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'

import { RouteError } from './route-error'

const meta = {
  title: 'Feedback & Status/RouteError',
  component: RouteError,
  parameters: {
    docs: {
      description: {
        component: `The error state every route shows when rendering fails: the body of \`(portal)/error.tsx\`. It is an
\`EmptyState\` in a \`Card\` with a "Try again" button that calls Next's \`reset\` and re-renders the
failed segment.

**Use it for** route error boundaries only. \`mp-core\` and Payload clients fail soft to empty
states, so reaching this means something unexpected. The message stays member-facing: the error
itself is logged, never shown.

**Don't use it for** a missing record (that is \`not-found\`), a page whose data could not be
loaded, or a page the user may not open; use \`EmptyState\` for those.

**Accessibility** The page body has \`role="alert"\`, so screen readers announce that the content
was replaced. "Try again" is a \`Button\`, reachable with Tab. The text is translated (English and
French).`,
      },
    },
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
  args: {
    error: Object.assign(new Error('Render failed'), { digest: 'story-digest' }),
    reset: fn(),
  },
} satisfies Meta<typeof RouteError>

export default meta
type Story = StoryObj<typeof meta>

/** What a member sees when a route fails to render; "Try again" re-renders the segment. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent("We couldn't load this page")
    await expect(canvas.queryByText('Render failed')).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.reset).toHaveBeenCalledOnce()
  },
}

export const French: Story = {
  globals: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Réessayer' })).toBeVisible()
  },
}
