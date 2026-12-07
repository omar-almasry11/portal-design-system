import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Button } from './button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './dialog'
import { PopupCloseButton } from './popup-close-button'

/**
 * A popup over the page. Every popup closes the same three ways, on desktop and on a phone: the
 * close button in its top corner, a click or tap on the dimmed page around it, and Escape. A long
 * popup scrolls inside itself, so the close button never scrolls out of reach.
 *
 * For "are you sure?" use `ConfirmDialog`, which closes the same ways without ever confirming.
 */
const meta = {
  title: 'Overlay/Dialog',
  component: Dialog,
  subcomponents: {
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
    DialogOverlay,
    DialogPortal,
    // The close button every popup draws: Dialog, ConfirmDialog and Sheet.
    PopupCloseButton,
  },
  parameters: {
    docs: {
      description: {
        component: `A popup over the page, built on the Radix Dialog. Every popup closes the same three ways, on
desktop and on a phone: the close button in its top corner (\`PopupCloseButton\`), a click or tap on
the dimmed page around it, and Escape. A long popup scrolls inside itself.

**Use it for** content or a short task that needs the reader's attention without leaving the page,
such as event details.

**Don't use it for** "are you sure?" (use \`ConfirmDialog\`), or a small panel attached to its
trigger (use \`Popover\`).

**Accessibility** Radix gives it the \`dialog\` role, keeps focus inside while it is open and
returns focus to the trigger on close. \`DialogTitle\` names it and \`DialogDescription\` describes
it. The close button is named "Close" in the reader's language.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

function Example({ long = false }: { long?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open popup</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Event details</DialogTitle>
          <DialogDescription>Virtual training session, 30 minutes.</DialogDescription>
        </DialogHeader>
        {Array.from({ length: long ? 30 : 2 }, (_, index) => (
          <p key={index} className="text-copy-16">
            Paragraph {index + 1} of the popup content.
          </p>
        ))}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export const Default: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)

    // The close button closes it.
    await userEvent.click(page.getByRole('button', { name: 'Open popup' }))
    await userEvent.click(await page.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())

    // So does a click on the page outside it.
    await userEvent.click(page.getByRole('button', { name: 'Open popup' }))
    await page.findByRole('dialog')
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]')!
    await userEvent.pointer({ keys: '[MouseLeft]', target: overlay, coords: { x: 5, y: 5 } })
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
  },
}

/** On a phone: page around the popup to tap, and a full-size close button that stays in view. */
export const OnAPhone: Story = {
  render: () => <Example long />,
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(page.getByRole('button', { name: 'Open popup' }))
    const dialog = await page.findByRole('dialog')
    const body = dialog.querySelector('[data-slot="dialog-body"]')!
    body.scrollTop = body.scrollHeight

    // Measured once the zoom-in animation has finished, at full size.
    const close = page.getByRole('button', { name: 'Close' })
    await waitFor(() => expect(close.getBoundingClientRect().width).toBeGreaterThanOrEqual(40))
    await expect(close.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  },
}
