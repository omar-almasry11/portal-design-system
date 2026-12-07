import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { Progress } from './progress'

/**
 * A bar that fills to a value from 0 to 100. Horizontal by default; `orientation="vertical"`
 * fills from the bottom (a target's thermometer, given a height), and `tone="success"` draws it
 * green. A value over 100 (a target passed) draws a full bar, so state the real figure in text.
 */
const meta = {
  title: 'Feedback & Status/Progress',
  component: Progress,
  parameters: {
    docs: {
      description: {
        component: `A bar that fills to a value from 0 to 100, built on the Radix Progress. Horizontal by default;
\`orientation="vertical"\` fills from the bottom, and \`tone="success"\` draws it green.

**Use it for** progress towards a known total: profile completeness in \`ProfileMenu\`, the Getting
Started checklist, Revenue Management targets and an upload in progress.

**Don't use it for** a ring (use \`ProgressRing\`), or a wait of unknown length (use \`Skeleton\`).

**Accessibility** It has the \`progressbar\` role and announces its value. Give it an \`aria-label\`
or \`aria-labelledby\`, because the bar has no name of its own. A value over 100 (a target passed)
draws and announces a full bar, so state the real figure in text beside it. The fill does not
animate under reduced motion.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    tone: { control: 'inline-radio', options: ['default', 'success'] },
  },
  args: { value: 60, 'aria-label': 'Progress to target' },
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Progress to target' })
    expect(bar).toHaveAttribute('aria-valuenow', '60')
  },
}

/** A thermometer: vertical, green, in a box that gives it its height. */
export const Vertical: Story = {
  args: { orientation: 'vertical', tone: 'success', value: 41, className: 'w-4' },
  render: (args) => (
    <div className="h-40">
      <Progress {...args} />
    </div>
  ),
}

/** Past the target: the bar is full and announces 100; the text beside it gives the 168%. */
export const OverTarget: Story = {
  args: { orientation: 'vertical', tone: 'success', value: 168, className: 'w-4' },
  render: (args) => (
    <div className="flex h-40 items-end gap-3">
      <Progress {...args} />
      <p className="text-copy-14">168% of target</p>
    </div>
  ),
  play: ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Progress to target' })
    expect(bar).toHaveAttribute('aria-valuenow', '100')
  },
}
