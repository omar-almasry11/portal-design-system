import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'

import { FormErrorSummary } from './form-error-summary'

/**
 * What went wrong with a save, at the top of every edit form (`EntityForm` draws it): each card
 * with a problem links to the card, and each field under it links to the field. See the
 * `ErrorSummaryLinksToTheField` story of `Forms/EntityForm` for the whole flow.
 */
const meta = {
  title: 'Forms/FormErrorSummary',
  component: FormErrorSummary,
  parameters: {
    docs: {
      description: {
        component: `What went wrong with a save, at the top of an edit form. Each card with a problem is a link to the card, and under it each field is a link that scrolls to the field and puts the cursor in it (\`onSelectField\`). \`notices\` are messages with no field to link to. \`EntityForm\` works out the groups and renders it.

**Use it for** the result of a failed save in a form with sections.

**Don't use it for** the message under one field (use \`FormMessage\`) or for a successful save, which the page confirms itself.

**Behaviour** It appears at the top of the form after a failed save and takes focus. A field leaves
the list as soon as it is fixed, and the summary goes when none are left.

**Content** The title says the save did not go through. Each line is the field's label and its
message, the same sentence shown on the field. A message says what to enter, not only that the
value is wrong.

**Accessibility** It has \`role="alert"\`, so it is announced when it appears. It can take focus without joining the tab order, and \`EntityForm\` moves focus to it after a failed save.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    title: "We couldn't save your changes",
    intro: '3 fields need your attention. Select one to go straight to it.',
    groups: [
      {
        sectionId: 'profile_details',
        sectionTitle: 'Profile Details',
        items: [
          {
            path: 'first_name',
            label: 'First name',
            message: 'This field is required.',
            controlId: 'first-name',
          },
          {
            path: 'phone',
            label: 'Phone',
            message:
              'Enter a phone number using digits, spaces and + ( ) - . only, with 7 to 15 digits.',
            controlId: 'phone',
          },
        ],
      },
      {
        sectionId: 'address',
        sectionTitle: 'Address',
        items: [{ path: 'city', label: 'City', message: 'This field is required.' }],
      },
    ],
    onSelectField: fn(),
  },
} satisfies Meta<typeof FormErrorSummary>

export default meta
type Story = StoryObj<typeof meta>

/** Cards as links, their fields as links under them. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('link', { name: 'Address' })).toHaveAttribute('href', '#address')
    await userEvent.click(canvas.getByRole('link', { name: 'City: This field is required.' }))
    expect(args.onSelectField).toHaveBeenCalledWith('city', 'address')
  },
}

/** A message with no field to link to (the server refused something this form does not draw). */
export const WithNotices: Story = {
  args: {
    intro: '1 field needs your attention. Select one to go straight to it.',
    groups: [
      {
        sectionId: 'address',
        sectionTitle: 'Address',
        items: [{ path: 'city', label: 'City', message: 'This field is required.' }],
      },
    ],
    notices: ['Your agency could not be updated. Please try again later.'],
  },
}

/** The server could not be reached: no list, the title is the whole message. */
export const Unreachable: Story = {
  args: {
    title: "We couldn't reach the server. Your changes have not been saved.",
    intro: undefined,
    groups: [],
  },
}
