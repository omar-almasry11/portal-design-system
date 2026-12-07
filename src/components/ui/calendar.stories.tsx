import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import type { DateRange } from 'react-day-picker'
import { expect, waitFor } from 'storybook/test'

import { Calendar, CalendarDayButton } from './calendar'

// A fixed "today" and month, so the stories look the same on any day they are opened.
const today = new Date(2027, 2, 10)
const month = new Date(2027, 2, 1)

const meta = {
  title: 'Form Controls/Calendar',
  component: Calendar,
  subcomponents: { CalendarDayButton },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A month grid for picking one day or a range of days, built on react-day-picker. In the portal it is the panel that \`DateField\` opens.

**Use it for** a date picker that stays open on the page, a range such as the travel window of an offer, or a new date control.

**Don't use it for** a date in a form (use \`DateField\`, which adds the trigger, the popover and clearing), or for showing events on their dates (use \`EventCalendar\`).

**Accessibility** react-day-picker draws a grid in which every day is a button named with its full date. Arrow keys move between days, Page Up and Page Down change the month, and Enter or Space picks the focused day. The previous and next month buttons have their own names.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

function SingleExample() {
  const [selected, setSelected] = useState<Date | undefined>(new Date(2027, 2, 18))
  return (
    <Calendar
      mode="single"
      today={today}
      defaultMonth={month}
      selected={selected}
      onSelect={setSelected}
      className="rounded-md border"
    />
  )
}

/** One day. Picking another day moves the selection. */
export const Default: Story = {
  render: () => <SingleExample />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: /March 18th, 2027/ })).toHaveAttribute(
      'data-selected-single',
      'true',
    )

    await userEvent.click(canvas.getByRole('button', { name: /March 24th, 2027/ }))
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: /March 24th, 2027/ })).toHaveAttribute(
        'data-selected-single',
        'true',
      ),
    )
    await expect(canvas.getByRole('button', { name: /March 18th, 2027/ })).not.toHaveAttribute(
      'data-selected-single',
      'true',
    )
  },
}

function RangeExample() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2027, 2, 8),
    to: new Date(2027, 2, 19),
  })
  return (
    <Calendar
      mode="range"
      today={today}
      defaultMonth={month}
      numberOfMonths={2}
      selected={range}
      onSelect={setRange}
      className="rounded-md border"
    />
  )
}

/** A range across two months, such as the sailing dates of an offer. */
export const Range: Story = {
  render: () => <RangeExample />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /March 8th, 2027/ })).toHaveAttribute(
      'data-range-start',
      'true',
    )
    await expect(canvas.getByRole('button', { name: /March 12th, 2027/ })).toHaveAttribute(
      'data-range-middle',
      'true',
    )
    await expect(canvas.getByRole('button', { name: /March 19th, 2027/ })).toHaveAttribute(
      'data-range-end',
      'true',
    )
  },
}

/** `captionLayout="dropdown"`: month and year menus, as `DateField` shows for a contract date. */
export const WithDropdowns: Story = {
  args: {
    mode: 'single',
    today,
    defaultMonth: month,
    captionLayout: 'dropdown',
    startMonth: new Date(2017, 0),
    endMonth: new Date(2037, 11),
    className: 'rounded-md border',
  },
  play: async ({ canvas, userEvent }) => {
    const monthMenu = canvas.getAllByRole('combobox')[0]!
    await userEvent.selectOptions(monthMenu, '5')
    await expect(await canvas.findByRole('button', { name: /June 15th, 2027/ })).toBeVisible()
  },
}

/** Days that cannot be picked are dimmed and disabled: here, every day before today. */
export const DisabledDays: Story = {
  args: {
    mode: 'single',
    today,
    defaultMonth: month,
    disabled: { before: today },
    className: 'rounded-md border',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /March 9th, 2027/ })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: /March 11th, 2027/ })).toBeEnabled()
  },
}

/** `showWeekNumber` adds the week of the year at the start of each row. */
export const WeekNumbers: Story = {
  args: {
    mode: 'single',
    today,
    defaultMonth: month,
    showWeekNumber: true,
    className: 'rounded-md border',
  },
}

/** `showOutsideDays={false}` leaves the days of the neighbouring months blank. */
export const WithoutOutsideDays: Story = {
  args: {
    mode: 'single',
    today,
    defaultMonth: month,
    showOutsideDays: false,
    className: 'rounded-md border',
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /February 28th, 2027/ })).toBeNull()
  },
}
