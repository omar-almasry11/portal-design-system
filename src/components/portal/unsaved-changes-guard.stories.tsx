import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { UnsavedChangesGuard } from './unsaved-changes-guard'

const leaveAction = fn()

function GuardDemo({ enabled }: { enabled: boolean }) {
  return (
    <UnsavedChangesGuard enabled={enabled}>
      {(requestLeave) => (
        <button
          type="button"
          onClick={() => {
            leaveAction.mockClear()
            requestLeave(leaveAction)
          }}
        >
          Leave page
        </button>
      )}
    </UnsavedChangesGuard>
  )
}

const meta = {
  title: 'Forms/UnsavedChangesGuard',
  component: GuardDemo,
  parameters: {
    docs: {
      description: {
        component: `Asks before the member leaves a form with unsaved changes, while \`enabled\`, using \`ConfirmDialog\`. It covers a link away, Back and Forward to another page, and the form's own Cancel and Back through \`requestLeave\`. Moving to a \`#section\` of the same page is never asked about.

**Use it for** wrapping a form whose edits would be lost on leaving. \`EntityForm\` already wraps itself.

**Don't use it for** confirming a single action such as a deletion (use \`ConfirmDialog\`), or around a control that saves each change at once, such as \`PartnerExclusionsEditor\`.

**Accessibility** The question is an alert dialog. Focus opens on "Keep editing", the safe choice, so Enter never discards by accident. Escape closes it without leaving. On close, focus returns to where the member was.`,
      },
    },
    layout: 'centered',
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof GuardDemo>

export default meta
type Story = StoryObj<typeof meta>

/** When clean, leave actions run immediately with no dialog. */
export const Clean: Story = {
  args: { enabled: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Leave page' }))
    expect(leaveAction).toHaveBeenCalledOnce()
    // `AlertDialog` portals to `document.body`, so the canvas is the wrong scope to
    // assert its absence in.
    expect(within(document.body).queryByRole('alertdialog')).toBeNull()
  },
}

/** When dirty, leave actions open a confirmation dialog first. */
export const Dirty: Story = {
  args: { enabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Leave page' }))

    const dialog = within(document.body)
    // The dialog's enter animation starts at opacity 0, so it is present before it is
    // visible — assert through waitFor rather than racing the first frame.
    await waitFor(() => expect(dialog.getByRole('alertdialog')).toBeVisible())
    expect(dialog.getByText('Discard unsaved changes?')).toBeVisible()
  },
}

/** Keep editing closes the dialog without leaving. */
export const KeepEditing: Story = {
  args: { enabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Leave page' }))

    const dialog = within(document.body)
    await userEvent.click(await dialog.findByRole('button', { name: 'Keep editing' }))
    // Radix keeps the content mounted for its exit animation.
    await waitFor(() => expect(dialog.queryByRole('alertdialog')).toBeNull())
    expect(leaveAction).not.toHaveBeenCalled()
    // Focus goes back to where the member was, not the top of the page.
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Leave page' })).toHaveFocus())
  },
}

/** Discard changes runs the pending leave action. */
export const DiscardChanges: Story = {
  args: { enabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Leave page' }))

    const dialog = within(document.body)
    await userEvent.click(await dialog.findByRole('button', { name: 'Discard changes' }))
    expect(leaveAction).toHaveBeenCalledOnce()
  },
}

/** The same dialog for a French member. */
export const French: Story = {
  args: { enabled: true },
  globals: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Leave page' }))

    const dialog = within(document.body)
    await waitFor(() =>
      expect(
        dialog.getByRole('alertdialog', { name: 'Abandonner les modifications non enregistrées?' }),
      ).toBeVisible(),
    )
    expect(dialog.getByRole('button', { name: 'Continuer la modification' })).toHaveFocus()
  },
}
