import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor, within } from 'storybook/test'

import { MasonryGrid } from './masonry-grid'
import { SectionCard } from './section-card'

const line = 'Small-ship cruising and bespoke river journeys curated for North American travellers.'

/** A card with a heading and `lines` paragraphs, so the cards come out at different heights. */
function Tile({
  title,
  lines = 1,
  className,
}: {
  title: string
  lines?: number
  className?: string
}) {
  return (
    <SectionCard title={title} className={className}>
      {Array.from({ length: lines }, (_, index) => (
        <p key={index} className="text-copy-16">
          {line}
        </p>
      ))}
    </SectionCard>
  )
}

const boxOf = (canvasElement: HTMLElement, name: string) =>
  within(canvasElement)
    .getByRole('heading', { level: 2, name })
    .closest('section')!
    .getBoundingClientRect()

/**
 * The grid every grid of cards uses (`CardGrid`, `FeatureGrid`, `ProfileLayout` and the block
 * grids are built on it): each card goes into whichever column is shortest, so a short card never
 * leaves an empty space under it. The columns, gap and spans are the grid's own classes.
 */
const meta = {
  title: 'Layout/MasonryGrid',
  component: MasonryGrid,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `The grid every grid of cards uses. From two columns up, each card goes into the column that is shortest at that point, so a short card never leaves an empty space under it. Columns, gap and spans stay the grid's own classes.

**Use it for** any grid of cards of uneven height. \`CardGrid\`, \`FeatureGrid\` and \`ProfileLayout\` are built on it; prefer those where they fit.

**Don't use it for** page layout or a table of records. Never write a raw \`grid grid-cols-*\` of cards instead.

**Accessibility** Cards are moved with grid placement only and stay where they are in the document, so reading and tab order are the child order at every width. Use \`as="ul"\` or \`as="ol"\` with an \`li\` per card for a list.`,
      },
    },
  },
  tags: ['autodocs'],
  globals: { viewport: { value: 'desktop' } },
  argTypes: {
    as: { control: { type: 'inline-radio' }, options: ['div', 'ul', 'ol'] },
    children: { table: { disable: true } },
  },
  args: {
    className: 'gap-grid sm:grid-cols-2 lg:grid-cols-3',
    children: (
      <>
        <Tile title="Long" lines={5} />
        <Tile title="Short" />
        <Tile title="Medium" lines={3} />
        <Tile title="Next" lines={2} />
        <Tile title="After that" lines={2} />
      </>
    ),
  },
} satisfies Meta<typeof MasonryGrid>

export default meta
type Story = StoryObj<typeof meta>

/** The fourth card goes under the shortest card, not under the tallest one in its row. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const short = boxOf(canvasElement, 'Short')
      const next = boxOf(canvasElement, 'Next')
      expect(next.left).toBe(short.left)
      expect(next.top).toBeGreaterThan(short.bottom)
      expect(next.top - short.bottom).toBeLessThan(24)
    })
    // The first row still starts level.
    expect(boxOf(canvasElement, 'Long').top).toBe(boxOf(canvasElement, 'Medium').top)
  },
}

/** Cards of the same height come out in plain rows, as a CSS grid would place them. */
export const SameHeights: Story = {
  args: {
    children: ['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((title) => (
      <Tile key={title} title={title} />
    )),
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(boxOf(canvasElement, 'Four').left).toBe(boxOf(canvasElement, 'One').left)
      expect(boxOf(canvasElement, 'Four').top).toBeGreaterThan(boxOf(canvasElement, 'One').bottom)
    })
    expect(boxOf(canvasElement, 'Three').top).toBe(boxOf(canvasElement, 'One').top)
  },
}

/** A `col-span-*` card takes the columns that are free highest up. */
export const WideCard: Story = {
  args: {
    children: (
      <>
        <Tile title="Long" lines={5} />
        <Tile title="Short" />
        <Tile title="Medium" lines={2} />
        <Tile title="Wide" lines={1} className="sm:col-span-2" />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const short = boxOf(canvasElement, 'Short')
      const medium = boxOf(canvasElement, 'Medium')
      const wide = boxOf(canvasElement, 'Wide')
      expect(wide.left).toBe(short.left)
      expect(wide.right).toBe(medium.right)
      expect(wide.top).toBeGreaterThan(medium.bottom)
    })
  },
}

/** Cards that fit in one row keep the plain grid, so side by side they share a height. */
export const OneRow: Story = {
  args: {
    className: 'gap-grid lg:grid-cols-2',
    children: (
      <>
        <Tile title="Progress" lines={3} />
        <Tile title="Your contact" />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(boxOf(canvasElement, 'Your contact').height).toBe(
        boxOf(canvasElement, 'Progress').height,
      ),
    )
  },
}

/** A list of cards: `as="ul"` with an `li` per card. */
export const AsAList: Story = {
  args: {
    as: 'ul',
    role: 'list',
    children: ['One', 'Two', 'Three', 'Four'].map((title, index) => (
      <li key={title}>
        <Tile title={title} lines={index === 1 ? 1 : 3} />
      </li>
    )),
  },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(4)
    await waitFor(() =>
      expect(boxOf(canvasElement, 'Four').left).toBe(boxOf(canvasElement, 'Two').left),
    )
  },
}

/** On a phone: one column, in reading order. */
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(boxOf(canvasElement, 'Next').top).toBeGreaterThan(
        boxOf(canvasElement, 'Medium').bottom,
      ),
    )
    expect(boxOf(canvasElement, 'Next').left).toBe(boxOf(canvasElement, 'Long').left)
  },
}
