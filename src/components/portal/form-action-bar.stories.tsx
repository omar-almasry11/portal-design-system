import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'

import { FormActionBar } from './form-action-bar'

const meta = {
  title: 'Forms/FormActionBar',
  component: FormActionBar,
  parameters: {
    docs: {
      description: {
        component: `The header of an edit form, stuck under the portal header: a back link, the record's title, and Cancel and Save, so Save is always in reach. Save submits the surrounding \`<form>\`. Cancel calls \`onCancel\` and does not navigate, so the form can ask about unsaved changes first; with \`onBack\`, Back does the same.

**Use it for** the top of a page that edits one record.

**Don't use it for** a form built with \`EntityForm\`, which already includes it, or for the buttons of a dialog (use \`ConfirmDialog\`).

**Accessibility** The title is an \`h2\`, because \`PortalHeader\` holds the page's \`h1\`. "Unsaved changes" is written into a \`role="status"\` region that is always present, so it is announced when it appears. While saving, both buttons are disabled and Save has \`aria-busy\`.`,
      },
    },
    layout: 'padded',
    nextjs: { appDirectory: true, navigation: { pathname: '/partner-profile/edit' } },
  },
  tags: ['autodocs'],
  args: {
    title: 'Edit Profile',
    backHref: '/partner-profile',
    onCancel: fn(),
  },
} satisfies Meta<typeof FormActionBar>

export default meta
type Story = StoryObj<typeof meta>

/** Title, back link, and both actions render; Save is enabled. */
export const Default: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('heading', { name: 'Edit Profile' })).toBeVisible()
    expect(canvas.getByRole('link', { name: /back/i })).toHaveAttribute('href', '/partner-profile')
    const save = canvas.getByRole('button', { name: 'Save' })
    const cancel = canvas.getByRole('button', { name: 'Cancel' })
    expect(save).toBeEnabled()
    expect(save.querySelector('[data-slot="save-status-icon"]')).toHaveAttribute(
      'data-state',
      'idle',
    )
    expect(cancel).toBeEnabled()
    expect(cancel.querySelector('.lucide-x')).toBeInTheDocument()
  },
}

/** Dirty state is announced, so a member knows work is pending. */
export const Dirty: Story = {
  args: { isDirty: true },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('Unsaved changes')).toBeVisible()
  },
}

/**
 * Submitting keeps the Save icon in place but disables both actions so a
 * double-submit is impossible, and it
 * supersedes the dirty hint — `isDirty` is deliberately true here so the
 * `!isSubmitting` half of that guard is actually exercised.
 */
export const Submitting: Story = {
  args: { isSubmitting: true, isDirty: true },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const save = canvas.getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    expect(save).toHaveAttribute('aria-busy', 'true')
    expect(save.querySelector('[data-slot="save-status-icon"]')).toHaveAttribute(
      'data-state',
      'idle',
    )
    expect(canvas.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(canvas.queryByText('Unsaved changes')).toBeNull()
  },
}

/** Confirmed success shows a full-strength checkmark and blocks an immediate resubmit. */
export const Successful: Story = {
  args: { isSaveSuccessful: true },
  play: ({ canvasElement }) => {
    const save = within(canvasElement).getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    expect(save).not.toHaveAttribute('aria-busy')
    expect(save.querySelector('[data-slot="save-status-icon"]')).toHaveAttribute(
      'data-state',
      'success',
    )
  },
}

/** Cancel calls back rather than navigating, so the form can confirm first. */
export const CancelCallsBack: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }))
    expect(args.onCancel).toHaveBeenCalledOnce()
  },
}
