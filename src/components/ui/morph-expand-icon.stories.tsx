import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'

import { ArrowDown, ArrowUp, ChevronsUpDown } from '@/lib/icons/lucide-icon-data'

import { Button } from './button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible'
import { MorphExpandIcon, MorphExpandIconFromTrigger, MorphStateIcon } from './morph-expand-icon'

const meta = {
  title: 'Action/MorphExpandIcon',
  component: MorphExpandIcon,
  subcomponents: { MorphStateIcon, MorphExpandIconFromTrigger },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
The open and closed mark on anything that expands: a chevron when collapsed that flattens into a dash when expanded. The portal draws it in \`Accordion\`, \`Select\`, \`Combobox\`, the sidebar groups and the filter menus.

**Use it for** the mark on a control that shows or hides content. Inside a Radix trigger use \`MorphExpandIconFromTrigger\`, which follows the trigger's state by itself. \`MorphStateIcon\` morphs between any two icons, such as the sort arrows of \`DataTable\`.

**Don't use it for** an icon that reacts to hover inside a button (use \`MorphButtonIcon\`).

**Accessibility** The icon is \`aria-hidden\`: it says nothing by itself, so the control around it must carry the state, with \`aria-expanded\` on the button. When the reader prefers reduced motion the shape swaps without animating.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { expanded: false, size: 24, prefersReducedMotion: false },
} satisfies Meta<typeof MorphExpandIcon>

export default meta
type Story = StoryObj<typeof meta>

/** Collapsed: a chevron pointing down. */
export const Collapsed: Story = {}

/** Expanded: a dash, which also reads as "collapse me". */
export const Expanded: Story = { args: { expanded: true } }

function ToggleExample({ prefersReducedMotion }: { prefersReducedMotion?: boolean }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="grid w-72 gap-2">
      <Button
        variant="outline"
        aria-expanded={expanded}
        aria-controls="commission-details"
        onClick={() => setExpanded(!expanded)}
        className="justify-between"
      >
        Commission details
        <MorphExpandIcon expanded={expanded} prefersReducedMotion={prefersReducedMotion} />
      </Button>
      {expanded && (
        <p id="commission-details" className="text-copy-14">
          Paid monthly, on bookings that have travelled.
        </p>
      )}
    </div>
  )
}

/** Driven by a value the page already holds. The button, not the icon, carries the state. */
export const InAToggle: Story = {
  render: (args) => <ToggleExample prefersReducedMotion={args.prefersReducedMotion} />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Commission details' })
    const path = button.querySelector('path')
    const collapsed = path?.getAttribute('d')
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(button)
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(canvas.getByText(/Paid monthly/)).toBeVisible()
    await waitFor(() => expect(path).not.toHaveAttribute('d', collapsed))
  },
}

/**
 * `MorphExpandIconFromTrigger` reads the open state from the Radix trigger it sits in, so the
 * call site wires nothing.
 */
export const FromTrigger: Story = {
  render: () => (
    <Collapsible className="w-72">
      <CollapsibleTrigger className="text-label-14 flex w-full items-center justify-between rounded-md border px-3 py-2">
        Preferred partners
        <MorphExpandIconFromTrigger triggerSlot="collapsible-trigger" />
      </CollapsibleTrigger>
      <CollapsibleContent className="text-copy-14 mt-1 flex flex-col gap-1 ps-3">
        <span className="py-1">Aurelia Cruises</span>
        <span className="py-1">Harbourline Hotels</span>
        <span className="py-1">Summit Rail Journeys</span>
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Preferred partners' })
    const path = trigger.querySelector('path')
    const collapsed = path?.getAttribute('d')

    await userEvent.click(trigger)
    await expect(await canvas.findByText('Aurelia Cruises')).toBeVisible()
    await waitFor(() => expect(path).not.toHaveAttribute('d', collapsed))
  },
}

const sortIcons = { none: ChevronsUpDown, asc: ArrowUp, desc: ArrowDown }
const nextSort = { none: 'asc', asc: 'desc', desc: 'none' } as const
const sortLabels = { none: 'not sorted', asc: 'sorted A to Z', desc: 'sorted Z to A' }

function SortExample() {
  const [sort, setSort] = useState<keyof typeof sortIcons>('none')
  return (
    <Button variant="ghost" onClick={() => setSort(nextSort[sort])}>
      Agency name, {sortLabels[sort]}
      <MorphStateIcon icon={sortIcons[sort]} prefersReducedMotion={false} />
    </Button>
  )
}

/** `MorphStateIcon` with any icons: here the sort arrows of a table column. */
export const StateIcon: Story = {
  render: () => <SortExample />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: /Agency name/ })
    const path = button.querySelector('path')
    const unsorted = path?.getAttribute('d')

    await userEvent.click(button)
    await expect(button).toHaveAccessibleName('Agency name, sorted A to Z')
    await waitFor(() => expect(path).not.toHaveAttribute('d', unsorted))
  },
}

/** With reduced motion the chevron becomes the dash at once, with no animation between them. */
export const ReducedMotion: Story = {
  args: { prefersReducedMotion: true },
  render: InAToggle.render,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Commission details' })
    const collapsed = button.querySelector('path')?.getAttribute('d')

    await userEvent.click(button)
    await waitFor(() => expect(button.querySelector('path')).not.toHaveAttribute('d', collapsed))
  },
}
