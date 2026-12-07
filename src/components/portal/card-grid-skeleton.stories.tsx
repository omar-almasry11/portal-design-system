import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { CardGridSkeleton } from './card-grid-skeleton'

const meta = {
  title: 'Feedback & Status/CardGridSkeleton',
  component: CardGridSkeleton,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The loading placeholder for a grid of cards: pulsing blocks in the shape of \`ContentCard\` (image, eyebrow, title, description) laid out by \`CardGrid\`, so the page does not jump when the real cards arrive.

**Use it for** the \`Suspense\` fallback or \`loading\` file of a card listing, such as Partners, Offers, Learning and the newsfeed. Pass the page size as \`count\` and the same \`columns\` as the real grid.

**Don't use it for** a list that finished loading with nothing in it; use \`EmptyState\`. For a single loading line or shape, use \`Skeleton\`.

**Accessibility** The placeholders are plain elements with no role, name or live region, so a screen reader announces nothing while they show. The pulse is decoration only.
        `,
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    columns: { control: 'inline-radio', options: [2, 3, 4] },
  },
} satisfies Meta<typeof CardGridSkeleton>

export default meta
type Story = StoryObj<typeof meta>

const placeholders = (root: HTMLElement) => root.querySelectorAll('[data-slot="skeleton"]')

/** Six cards in the default three-column grid. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    // Four pulsing blocks per card: the image and three lines.
    await expect(placeholders(canvasElement)).toHaveLength(24)
  },
}

/** A full page of a directory: `count` is the page size, as on Partners and Offers. */
export const FullPage: Story = { args: { count: 12 } }

/** Two columns, for a narrow area or wide cards. */
export const TwoColumns: Story = { args: { count: 4, columns: 2 } }

/** Four columns, for a dense listing such as Learning. */
export const FourColumns: Story = {
  args: { count: 8, columns: 4 },
  play: async ({ canvasElement }) => {
    await expect(placeholders(canvasElement)).toHaveLength(32)
  },
}
