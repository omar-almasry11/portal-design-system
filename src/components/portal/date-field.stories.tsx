import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { DateField } from './date-field'

const meta = {
  title: 'Form Controls/DateField',
  component: DateField,
  parameters: {
    docs: {
      description: {
        component: `A date picker: a button that opens a \`Calendar\` in a \`Popover\`. \`FieldRenderer\` draws it for a \`date\` field, such as the travel dates of an air commission contract. It stores \`YYYY-MM-DD\`, or \`''\` for no date, and shows "14 Sep 2026".

**Use it for** one optional calendar date; the clear button beside it empties the field.

**Don't use it for** a date typed as free text (use \`Input\`) or for showing a month of events (use \`Calendar\`).

**Accessibility** The trigger is a button with \`aria-haspopup="dialog"\` and \`aria-expanded\`. Pass \`aria-label\`: the name then reads as field and date ("Travel Start, 14 Sep 2026"), and the clear button as "Clear travel start". An error shows as the red border and is read through \`aria-describedby\`.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
  args: { value: '', onChange: () => {} },
} satisfies Meta<typeof DateField>

export default meta
type Story = StoryObj<typeof meta>

/** A stored `YYYY-MM-DD` renders as an unambiguous display date, not the wire format. */
export const WithValue: Story = {
  args: { value: '2026-09-14', 'aria-label': 'Travel Start' },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText(/^Travel Start,/)).toHaveTextContent('14 Sep 2026')
  },
}

/** An unset date — the normal state for a nullable column — shows the placeholder. */
export const Empty: Story = {
  args: { 'aria-label': 'Travel End' },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText(/^Travel End,/)).toHaveTextContent('Pick a date')
    // Nothing to clear, so the clear affordance is absent rather than inert.
    expect(canvas.queryByLabelText('Clear travel end')).toBeNull()
  },
}

/** Picking a day commits the wire format and closes the popover. */
export const PicksADate: Story = {
  render: function PicksADateStory() {
    const [value, setValue] = useState('2026-09-14')
    return (
      <>
        <DateField value={value} onChange={setValue} aria-label="Travel Start" />
        <p data-testid="wire-value">{value}</p>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByLabelText(/^Travel Start,/))

    // Queried by the visible day number: the button's accessible name comes from
    // react-day-picker's own labelling, which is not ours to depend on. "20" is unique in
    // a month grid, and the caption dropdowns only ever hold months and four-digit years.
    const dialog = within(document.body)
    await userEvent.click(await dialog.findByText('20'))

    expect(canvas.getByTestId('wire-value')).toHaveTextContent('2026-09-20')
  },
}

/** Clearing sets the empty string, which the payload adapter maps to SQL `NULL`. */
export const Clears: Story = {
  render: function ClearsStory() {
    const [value, setValue] = useState('2026-09-14')
    return (
      <>
        <DateField value={value} onChange={setValue} aria-label="Travel Start" />
        <p data-testid="wire-value">{value || '(empty)'}</p>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByLabelText('Clear travel start'))
    expect(canvas.getByTestId('wire-value')).toHaveTextContent('(empty)')
  },
}

/** A value `mp-core` never wrote — a legacy import — degrades to unset, not a crash. */
export const UnparseableValue: Story = {
  args: { value: 'not-a-date', 'aria-label': 'Travel Start' },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText(/^Travel Start,/)).toHaveTextContent('Pick a date')
  },
}

export const Disabled: Story = {
  args: { value: '2026-09-14', disabled: true, 'aria-label': 'Travel Start' },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText(/^Travel Start,/)).toBeDisabled()
  },
}
