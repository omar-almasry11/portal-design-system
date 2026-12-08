import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { Button } from '@/components/ui/button'

import { ConfirmDialog, type ConfirmDialogProps } from './confirm-dialog'

const onConfirm = fn()

type DemoProps = Omit<ConfirmDialogProps, 'open' | 'onOpenChange' | 'onConfirm'>

/** The dialog behind a trigger, as a page would use it. */
function ConfirmDemo(props: DemoProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {props.confirmLabel}
      </Button>
      <ConfirmDialog
        {...props}
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => {
          onConfirm()
          setOpen(false)
        }}
      />
    </>
  )
}

const meta = {
  title: 'Overlay/ConfirmDialog',
  component: ConfirmDemo,
  parameters: {
    docs: {
      description: {
        component: `The one confirmation dialog: every "are you sure?" in the portal uses this instead of its own
\`AlertDialog\`, so copy placement, button order and focus behave the same everywhere. The caller
controls it and supplies translated copy.

**Use it for** confirming an action before it runs: discarding unsaved changes, removing an image,
deleting an offer. \`confirmLabel\` names the action, never a bare "OK"; \`tone="destructive"\` is for
actions that lose data or can't be undone.

**Don't use it for** content or forms over the page (use \`Dialog\`).

**Behaviour** It opens in the centre of the window over a dimmed page and stops the page until the
person answers. Cancel, Escape, the close button and a click outside all close it without
confirming. Focus returns to where it was when the dialog opened.

**Content** The title asks the question and names the thing: "Delete this offer?". The description
says what will happen and whether it can be undone. The confirm button repeats the action
("Delete offer"), never "OK" or "Yes".

**Accessibility** It has the \`alertdialog\` role and is named by its title. Focus opens on Cancel,
so Enter never confirms by accident. Cancel, Escape, the close button and a click outside all
close it without confirming, and focus returns to whatever opened it.`,
      },
    },
    layout: 'centered',
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
  args: {
    title: 'Remove image?',
    description: 'The banner image will be removed from your profile.',
    confirmLabel: 'Remove image',
  },
  beforeEach: () => onConfirm.mockClear(),
} satisfies Meta<typeof ConfirmDemo>

export default meta
type Story = StoryObj<typeof meta>

/** Opens on Cancel, the safe choice; confirming runs the action once. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Remove image' }))

    const body = within(document.body)
    const dialog = await body.findByRole('alertdialog', { name: 'Remove image?' })
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus(),
    )

    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove image' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  },
}

/** Escape closes without confirming and returns focus to the trigger. */
export const EscapeCancels: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Remove image' })
    await userEvent.click(trigger)
    await within(document.body).findByRole('alertdialog')

    await userEvent.keyboard('{Escape}')

    await waitFor(() => expect(within(document.body).queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(onConfirm).not.toHaveBeenCalled()
  },
}

/** The close button and a click on the page outside both close it, never confirming. */
export const CloseButtonAndOutsideClickCancel: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Remove image' })
    const body = within(document.body)

    await userEvent.click(trigger)
    const dialog = await body.findByRole('alertdialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())

    await userEvent.click(trigger)
    await body.findByRole('alertdialog')
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]')!
    await userEvent.pointer({ keys: '[MouseLeft]', target: overlay, coords: { x: 5, y: 5 } })
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())

    expect(onConfirm).not.toHaveBeenCalled()
  },
}

/** On a phone: the same close button, above the message, and page around it to tap. */
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Remove image' }))
    const dialog = await within(document.body).findByRole('alertdialog')
    const close = within(dialog).getByRole('button', { name: 'Close' })
    await waitFor(() => expect(close.getBoundingClientRect().width).toBeGreaterThanOrEqual(40))
  },
}

/** For actions that lose data: destructive styling on the title and border. */
export const Destructive: Story = {
  args: {
    tone: 'destructive',
    title: 'Delete this offer?',
    description: 'Members will no longer see it. This can’t be undone.',
    confirmLabel: 'Delete offer',
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Delete offer' }))
    await within(document.body).findByRole('alertdialog', { name: 'Delete this offer?' })
  },
}

/** The Cancel default follows the locale; the caller's copy is passed in already translated. */
export const French: Story = {
  globals: { locale: 'fr' },
  args: {
    title: 'Supprimer l’image?',
    description: 'L’image de bannière sera retirée de votre profil.',
    confirmLabel: 'Supprimer l’image',
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Supprimer l’image' }))
    const dialog = await within(document.body).findByRole('alertdialog')
    // The enter animation starts at opacity 0; wait for it rather than racing the first frame.
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Annuler' })).toBeVisible(),
    )
  },
}
