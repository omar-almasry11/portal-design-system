import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { TriangleAlert } from 'lucide-react'
import { expect, fn, waitFor, within } from 'storybook/test'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'
import { Button } from './button'

const onConfirm = fn()

const meta = {
  title: 'Overlay/AlertDialog',
  component: AlertDialog,
  subcomponents: {
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
    AlertDialogOverlay,
    AlertDialogPortal,
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A confirmation popup that stops the page until the reader answers. It is the primitive under \`ConfirmDialog\`, which is the form every "are you sure?" in the portal takes.

**Use it for** a confirmation that needs something \`ConfirmDialog\` does not offer, such as a media icon above the title or the compact \`sm\` size.

**Don't use it for** an ordinary "are you sure?" (use \`ConfirmDialog\`), or for content the reader only reads or edits (use \`Dialog\`).

**Accessibility** Radix gives it the \`alertdialog\` role, named by \`AlertDialogTitle\` and described by \`AlertDialogDescription\`. Focus is kept inside and lands on \`AlertDialogCancel\` when it opens, so Enter never confirms by accident. Escape closes it. A click outside does nothing unless \`onDismiss\` is passed, which also adds a close button.
`,
      },
    },
  },
  tags: ['autodocs'],
  beforeEach: () => onConfirm.mockClear(),
} satisfies Meta<typeof AlertDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Opens on Cancel, the safe choice. Cancel closes it without acting; the action runs once. */
export const Default: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Remove advisor</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this advisor?</AlertDialogTitle>
          <AlertDialogDescription>
            Camille Fontaine will lose access to the Member Portal for Northwind Travel.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Remove advisor</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: 'Remove advisor' })

    await userEvent.click(trigger)
    const dialog = await page.findByRole('alertdialog', { name: 'Remove this advisor?' })
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus(),
    )

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(page.queryByRole('alertdialog')).toBeNull())
    await expect(onConfirm).not.toHaveBeenCalled()

    await userEvent.click(trigger)
    const reopened = await page.findByRole('alertdialog')
    await userEvent.click(within(reopened).getByRole('button', { name: 'Remove advisor' }))
    await waitFor(() => expect(page.queryByRole('alertdialog')).toBeNull())
    await expect(onConfirm).toHaveBeenCalledTimes(1)
  },
}

/** `size="sm"`: a narrow popup with a centred header and the two buttons side by side. */
export const Small: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Sign out</Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Sign out?</AlertDialogTitle>
          <AlertDialogDescription>Unsaved profile changes will be lost.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Stay</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Sign out</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Sign out' }))
    const dialog = await page.findByRole('alertdialog', { name: 'Sign out?' })
    await expect(dialog).toHaveAttribute('data-size', 'sm')
  },
}

/** `AlertDialogMedia` holds an icon beside the title, or above it on a phone. */
export const WithMedia: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Withdraw offer</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <TriangleAlert aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>Withdraw this offer?</AlertDialogTitle>
          <AlertDialogDescription>
            Advisors will no longer see the Aurelia Cruises spring offer. Bookings already made are
            not affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep offer</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Withdraw offer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Withdraw offer' }))
    const dialog = await page.findByRole('alertdialog', { name: 'Withdraw this offer?' })
    await expect(dialog.querySelector('[data-slot="alert-dialog-media"]')).toBeInTheDocument()
  },
}

function DismissibleExample() {
  const [open, setOpen] = useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Discard changes</Button>
      </AlertDialogTrigger>
      <AlertDialogContent onDismiss={() => setOpen(false)}>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
          <AlertDialogDescription>
            The edits to your agency profile have not been saved.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Discard changes</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * With `onDismiss` it closes like every other popup: a close button in the corner and a click on
 * the dimmed page. Both only dismiss; neither confirms.
 */
export const Dismissible: Story = {
  render: () => <DismissibleExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: 'Discard changes' })

    await userEvent.click(trigger)
    await userEvent.click(await page.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(page.queryByRole('alertdialog')).toBeNull())

    await userEvent.click(trigger)
    await page.findByRole('alertdialog')
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="alert-dialog-overlay"]')!
    await userEvent.pointer({ keys: '[MouseLeft]', target: overlay, coords: { x: 5, y: 5 } })
    await waitFor(() => expect(page.queryByRole('alertdialog')).toBeNull())
    await expect(onConfirm).not.toHaveBeenCalled()
  },
}

const consequences = [
  'Every advisor at Northwind Travel is signed out and can no longer sign in.',
  'The agency is taken off the member directory and partner contact lists.',
  'Open commission statements stay available to Ensemble staff only.',
  'Marketing enrolments for the agency are paused until it is active again.',
  'Saved offers and favourites are kept, and return if the agency is set active.',
  'Scheduled newsletters to the agency stop from the next send.',
]

/** A long message scrolls inside the popup, which never grows past the screen. */
export const LongContent: Story = {
  render: (args) => (
    <AlertDialog {...args}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Set agency inactive</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Set Northwind Travel inactive?</AlertDialogTitle>
          <AlertDialogDescription>
            This affects everyone at the agency. Read what changes before you continue.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="text-copy-14 grid list-disc gap-2 ps-5">
          {[...consequences, ...consequences, ...consequences].map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Set inactive</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Set agency inactive' }))
    const dialog = await page.findByRole('alertdialog')
    await waitFor(() => expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight))
  },
}
