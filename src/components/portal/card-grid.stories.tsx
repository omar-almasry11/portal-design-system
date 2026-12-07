import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Tag } from '@/components/ui/tag'
import { CardGrid, type CardGridColumns } from './card-grid'
import { ContentCard } from './content-card'
import { EmptyState } from './empty-state'
import { CardGridSkeleton } from './card-grid-skeleton'

const partners = [
  { title: 'Seabright Harbour Hotel', desc: 'Coastal stays with a view.' },
  { title: 'Riverbend Cruises', desc: 'River journeys, slowly told.' },
  { title: 'Opaline Cruises', desc: 'Quiet luxury at sea.' },
  { title: 'Kingsgate Hotel London', desc: 'A grand hotel by the station.' },
  { title: 'Crossline Rail', desc: 'Cross the country by train.' },
  { title: 'Granite Peak Rail', desc: 'Mountain views from every seat.' },
  { title: 'Northlight Cruises', desc: 'Calm ships, long itineraries.' },
  { title: 'Linden House Hotels', desc: 'Hospitality, done quietly.' },
]

function PartnerCards({ featured = false }: { featured?: boolean }) {
  return (
    <>
      {featured && (
        <ContentCard
          featured
          className="sm:col-span-2 lg:col-span-1"
          title="Vista Voyages Group — Partner of the Month"
          mediaLabel="Vista & Jade"
          badge={<Tag variant="promo">Partner of the Month</Tag>}
        />
      )}
      {partners.map((p) => (
        <ContentCard
          key={p.title}
          href="#"
          title={p.title}
          mediaLabel={p.title}
          description={p.desc}
        />
      ))}
    </>
  )
}

const meta = {
  title: 'Layout/CardGrid',
  component: CardGrid,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `The responsive grid for cards of one kind: one column, two from \`sm\` and three from \`lg\` by default. \`columns\` sets the widest layout to 2, 3 or 4. It is a \`MasonryGrid\`, so a short card never leaves an empty space under it.

**Use it for** listing pages: partners, offers, learning and business services use it. A child can span wider with a \`col-span-*\` class, as the featured card does. Pair it with \`CardGridSkeleton\` while loading and \`EmptyState\` when there is nothing to show.

**Don't use it for** cards of deliberately different sizes (use \`BentoGrid\`) or for profile cards (use \`ProfileLayout\`). Use \`className\` for spacing only.

**Accessibility** It renders a plain \`div\` and adds no role. Cards keep their DOM order for reading and tabbing.`,
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    columns: {
      control: { type: 'inline-radio' },
      options: [2, 3, 4] satisfies CardGridColumns[],
    },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
  // Every story renders its own cards; `children` is only here because CardGrid requires it.
  args: { columns: 3 as CardGridColumns, children: null },
  render: (args) => (
    <CardGrid columns={Number(args.columns) as CardGridColumns}>
      <PartnerCards featured />
    </CardGrid>
  ),
} satisfies Meta<typeof CardGrid>

export default meta
type Story = StoryObj<typeof meta>

export const PartnerGrid: Story = {}

export const FourColumns: Story = {
  args: { columns: 4 },
  render: (args) => (
    <CardGrid columns={Number(args.columns) as CardGridColumns}>
      <PartnerCards />
    </CardGrid>
  ),
}

export const Loading: Story = {
  render: () => <CardGridSkeleton count={6} />,
}

export const Empty: Story = {
  render: () => (
    <EmptyState title="No partners found" description="Try adjusting your search or filters." />
  ),
}
