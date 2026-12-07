import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Slider } from './slider'

/** Picks a number, or a range with two thumbs. The accessible name goes on each thumb. */
const meta = {
  title: 'Form Controls/Slider',
  component: Slider,
  parameters: {
    docs: {
      description: {
        component: `Picks a number by dragging a thumb along a track, built on the Radix slider. Two values give a range. \`EarningsCalculator\` uses it for the figures a member adjusts to see an estimate.

**Use it for** a value between a known \`min\` and \`max\` (0 to 100 unless set).

**Don't use it for** an exact number the user has to type (use \`Input\` with \`type="number"\`) or for a choice between named options (use \`RadioGroup\` or \`Select\`).

**Accessibility** Radix gives each thumb \`role="slider"\`, so the \`aria-label\` or \`aria-labelledby\` passed to \`Slider\` is put on the thumbs, not the root. With focus on a thumb, the arrow keys change the value and Home and End jump to the minimum and maximum.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { 'aria-label': 'Result count', defaultValue: [30] },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Two values give two thumbs. */
export const Range: Story = { args: { 'aria-label': 'Price range', defaultValue: [20, 80] } }

export const Disabled: Story = { args: { disabled: true } }
