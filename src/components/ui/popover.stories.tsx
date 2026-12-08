import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor, within } from 'storybook/test'

import { Button } from './button'
import { Checkbox } from './checkbox'
import { Input } from './input'
import { Label } from './label'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from './popover'

const meta = {
  title: 'Overlay/Popover',
  component: Popover,
  subcomponents: {
    PopoverTrigger,
    PopoverContent,
    PopoverAnchor,
    PopoverHeader,
    PopoverTitle,
    PopoverDescription,
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A small panel that opens beside the control that asked for it. In the portal it holds the account menu, the notifications list, the calendar of \`DateField\`, the list of \`Combobox\` and the filter menus.

**Use it for** short content or controls that belong to one trigger: filters, a picker, a contact card.

**Don't use it for** a hint on hover (use \`Tooltip\`, or \`HoverCard\` for a preview), a list of actions (use \`DropdownMenu\`), or anything the reader must answer (use \`Dialog\`).

**Accessibility** Radix sets \`aria-expanded\` and \`aria-controls\` on the trigger and gives the panel the \`dialog\` role. Focus moves into the panel on open and back to the trigger on close. Escape or a click outside closes it. The panel has no name unless you pass \`aria-label\`.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

/** A title and a short note beside the button that opened it. Escape closes it. */
export const Default: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button variant="outline">Your Ensemble contact</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Your Ensemble contact">
        <PopoverHeader>
          <PopoverTitle>Member Services</PopoverTitle>
          <PopoverDescription>
            Questions about your membership, statements or portal access. Replies within one working
            day.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: 'Your Ensemble contact' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(trigger)
    const panel = await page.findByRole('dialog', { name: 'Your Ensemble contact' })
    await waitFor(() => expect(within(panel).getByText('Member Services')).toBeVisible())
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
}

function FilterExample() {
  const [open, setOpen] = useState(false)
  const [types, setTypes] = useState({ cruise: true, hotel: false, rail: false })
  const count = Object.values(types).filter(Boolean).length
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">Partner type ({count})</Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Filter by partner type" className="grid gap-4">
        <PopoverHeader>
          <PopoverTitle>Partner type</PopoverTitle>
          <PopoverDescription>Show offers from these partners only.</PopoverDescription>
        </PopoverHeader>
        <div className="grid gap-3">
          {(
            [
              ['cruise', 'Cruise lines'],
              ['hotel', 'Hotels and resorts'],
              ['rail', 'Rail journeys'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex items-center gap-2">
              <Checkbox
                id={`type-${key}`}
                checked={types[key]}
                onCheckedChange={(checked) => setTypes({ ...types, [key]: checked === true })}
              />
              <Label htmlFor={`type-${key}`}>{label}</Label>
            </div>
          ))}
        </div>
        <Button size="sm" onClick={() => setOpen(false)}>
          Show offers
        </Button>
      </PopoverContent>
    </Popover>
  )
}

/** Controls inside the panel, as the filter menus use it. The page behind keeps its place. */
export const WithControls: Story = {
  render: () => <FilterExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Partner type (1)' }))
    await userEvent.click(await page.findByRole('checkbox', { name: 'Rail journeys' }))
    await userEvent.click(page.getByRole('button', { name: 'Show offers' }))

    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
    await expect(canvas.getByRole('button', { name: 'Partner type (2)' })).toBeVisible()
  },
}

/** `side` and `align` place the panel: here above the trigger, lined up with its end. */
export const Placement: Story = {
  render: (args) => (
    // Room above the trigger, so the panel is not flipped below it for lack of space.
    <div className="pt-64">
      <Popover {...args}>
        <PopoverTrigger asChild>
          <Button variant="outline">Commission rate</Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="end" aria-label="Commission rate">
          <PopoverHeader>
            <PopoverTitle>How the rate is set</PopoverTitle>
            <PopoverDescription>
              The rate depends on the partner and on your agency&apos;s sales with them last year.
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Commission rate' }))
    const panel = await page.findByRole('dialog', { name: 'Commission rate' })
    await expect(panel).toHaveAttribute('data-side', 'top')
    await expect(panel).toHaveAttribute('data-align', 'end')
  },
}

/**
 * `PopoverAnchor` places the panel against another element than its trigger: here the whole
 * field, though only the button opens it.
 */
export const Anchored: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverAnchor asChild>
        <div className="flex w-96 items-end gap-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="iata">IATA number</Label>
            <Input id="iata" defaultValue="12-3 4567 8" />
          </div>
          <PopoverTrigger asChild>
            <Button variant="outline">Where to find it</Button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent align="start" aria-label="Where to find your IATA number">
        <PopoverDescription>
          The eight digits on your agency&apos;s accreditation certificate.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Where to find it' }))
    const panel = await page.findByRole('dialog')
    const field = canvas.getByLabelText('IATA number')
    await waitFor(() =>
      expect(Math.round(panel.getBoundingClientRect().left)).toBe(
        Math.round(field.getBoundingClientRect().left),
      ),
    )
  },
}

/** Long content wraps inside the fixed width; keep a popover to a few lines. */
export const LongContent: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button variant="outline">Offer terms</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Offer terms">
        <PopoverHeader>
          <PopoverTitle>Aurelia Cruises spring offer: terms for advisors</PopoverTitle>
          <PopoverDescription>
            Bonus commission applies to new balcony and suite bookings made between 1 and 31 March
            for sailings that depart before the end of October. It cannot be combined with group
            rates, and it is paid with the statement that follows the sailing date.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    const panel = await page.findByRole('dialog', { name: 'Offer terms' })
    await waitFor(() => expect(panel).toBeVisible())
  },
}
