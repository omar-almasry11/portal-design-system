import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { PartnerExclusionsEditor, type ExclusionChange } from './partner-exclusions-editor'

/**
 * The partners an agency excludes from communications (the Partner communications card of
 * `/agency/edit`). Each change saves at once through `mp-core`'s exclusions module, with a toast;
 * a refusal is undone on screen and shown under the field. It is not part of the form's values.
 */
const meta = {
  title: 'Forms/PartnerExclusionsEditor',
  component: PartnerExclusionsEditor,
  parameters: {
    docs: {
      description: {
        component: `The partners an agency excludes from communications, on the Partner communications card of \`/agency/edit\`. Each change saves at once through \`onExclude\` or \`onInclude\` and shows a toast; a refusal is undone on screen and shown under the field. It is not part of the form's values: it never makes the form dirty, and the form's Save does not send it.

**Use it for** the agency's list of excluded partners.

**Don't use it for** a list that saves with the form (use \`Combobox\` with \`multiple\`).

**Accessibility** It is a multiple \`Combobox\` named by \`labels.label\`, with the help text tied to it by \`aria-describedby\`. A refusal is shown with \`role="alert"\` and added to the description. The control is disabled while a change is saving.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    candidates: [
      { id: '11111111-1111-4111-8111-111111111111', name: 'Crystal Cruises' },
      { id: '22222222-2222-4222-8222-222222222222', name: 'Example Hotels' },
      { id: '33333333-3333-4333-8333-333333333333', name: 'Sample Tours' },
    ],
    initial: [{ id: '22222222-2222-4222-8222-222222222222', name: 'Example Hotels' }],
    labels: {
      label: 'Partners to exclude',
      help: 'Only partners that send marketing communications through Ensemble are listed. Remove a partner to receive its communications again.',
      placeholder: 'Choose partners…',
      searchPlaceholder: 'Search partners',
      empty: 'No partners match.',
      excluded: '{name} excluded from your communications',
      included: '{name} is no longer excluded',
      failed: 'We couldn’t update your excluded partners. Please try again.',
    },
    onExclude: fn(async (): Promise<ExclusionChange> => ({ ok: true })),
    onInclude: fn(async (): Promise<ExclusionChange> => ({ ok: true })),
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PartnerExclusionsEditor>

export default meta
type Story = StoryObj<typeof meta>

/** One partner already excluded; the list offers the rest. */
export const Default: Story = {}

/** Choosing a partner excludes it at once. */
export const ExcludeAPartner: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /^Partners to exclude/ }))
    await userEvent.click(
      await within(document.body).findByRole('option', { name: /Crystal Cruises/ }),
    )
    await waitFor(() =>
      expect(args.onExclude).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111'),
    )
  },
}

/** When `mp-core` refuses, the chip comes back off and the reason shows under the field. */
export const Refused: Story = {
  args: {
    onExclude: fn(async (): Promise<ExclusionChange> => ({
      ok: false,
      message: 'Only an administrator of the agency changes its record.',
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /^Partners to exclude/ }))
    await userEvent.click(
      await within(document.body).findByRole('option', { name: /Crystal Cruises/ }),
    )
    await expect(
      await canvas.findByText('Only an administrator of the agency changes its record.'),
    ).toBeVisible()
  },
}

/** Nothing excluded yet. */
export const NoneExcluded: Story = { args: { initial: [] } }
