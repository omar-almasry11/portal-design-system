import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { LayoutGrid, List } from 'lucide-react'

import { ToggleGroup, ToggleGroupItem } from './toggle-group'

const meta = {
  title: 'Action/ToggleGroup',
  component: ToggleGroup,
  subcomponents: { ToggleGroupItem },
  parameters: {
    docs: {
      description: {
        component: `A row of \`ToggleGroupItem\` buttons that share one value, joined into a single control.
\`type="single"\` keeps one item on; \`type="multiple"\` allows several.

**Use it for** switching what a panel shows without leaving the page: the partner type filter on
the Revenue Management targets, the choice in \`EarningsCalculator\`, a grid or list view.

**Don't use it for** a choice that is saved with a form (use \`RadioGroup\`), in-page tabs with
their own panels (use \`Tabs\`), or one on/off option (use \`Toggle\`).

**Accessibility** Radix makes the group one Tab stop and moves focus between items with the arrow
keys. In a single group each item is announced as a radio button with its checked state; in a
multiple group each is a pressed or unpressed button.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { type: 'single' },
} satisfies Meta<typeof ToggleGroup>

export default meta
type Story = StoryObj<typeof meta>

export const SingleSelect: Story = {
  render: () => (
    <ToggleGroup type="single" defaultValue="grid" variant="outline">
      <ToggleGroupItem value="grid" aria-label="Grid view">
        <LayoutGrid className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List view">
        <List className="size-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
}
