import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Image from 'next/image'
import { useState } from 'react'
import { expect } from 'storybook/test'

import { ContentCard } from '@/components/portal/content-card'
import { DataList, type DataListStatus } from '@/components/portal/data-list'
import { PageHeader } from '@/components/portal/page-header'
import { PageShell } from '@/components/portal/page-shell'
import type { FilterDef, SearchFilterState } from '@/components/portal/search-filter-bar'
import { Tag } from '@/components/ui/tag'

type Offer = {
  id: string
  title: string
  partner: string
  kind: string
  dates: string
  headline: string
  image: { src: string; alt: string }
}

const OFFERS: Offer[] = [
  {
    id: 'offer-1',
    title: 'Bonus commission on Mediterranean sailings',
    partner: 'Quillmere Cruises',
    kind: 'Advisor incentive',
    dates: 'Book by 31 March',
    headline: 'Earn an extra 3% on every balcony stateroom booked this spring.',
    image: { src: '/placeholders/learning/cruise-at-sunset.jpg', alt: 'A cruise ship at sunset' },
  },
  {
    id: 'offer-2',
    title: 'Fourth night free at the lagoon villas',
    partner: 'Palmwick Resorts',
    kind: 'Client offer',
    dates: 'Travel until 30 June',
    headline: 'Your clients stay four nights and pay for three, with breakfast included.',
    image: { src: '/placeholders/learning/resort-pool.jpg', alt: 'A resort pool beside the sea' },
  },
  {
    id: 'offer-3',
    title: 'Family savings on small-group safaris',
    partner: 'Thornveld Trails',
    kind: 'Client offer',
    dates: 'Book by 15 April',
    headline: 'Children under twelve travel at half price on eight-day departures.',
    image: { src: '/placeholders/learning/safari.jpg', alt: 'A safari vehicle on the savannah' },
  },
  {
    id: 'offer-4',
    title: 'Complimentary transfers on beach escapes',
    partner: 'Coralwick Holidays',
    kind: 'Client offer',
    dates: 'Travel until 31 August',
    headline: 'Private airport transfers are on us for every seven-night stay.',
    image: { src: '/placeholders/learning/family-beach.jpg', alt: 'A family walking on a beach' },
  },
  {
    id: 'offer-5',
    title: 'Double points on ocean-view suites',
    partner: 'Northwind Voyages',
    kind: 'Advisor incentive',
    dates: 'Book by 30 April',
    headline: 'Collect double reward points on suite bookings for autumn departures.',
    image: { src: '/placeholders/learning/open-sea.jpg', alt: 'Open sea under a clear sky' },
  },
  {
    id: 'offer-6',
    title: 'Resort credit for winter sun stays',
    partner: 'Solvarra Hotels',
    kind: 'Client offer',
    dates: 'Travel from 1 November',
    headline: 'A resort credit for each room, to spend on dining and the spa.',
    image: { src: '/placeholders/learning/poolside.jpg', alt: 'Loungers beside a hotel pool' },
  },
]

const FILTERS: FilterDef[] = [
  {
    id: 'type',
    label: 'Type',
    options: [
      { value: 'client', label: 'Client offer' },
      { value: 'advisor', label: 'Advisor incentive' },
    ],
  },
  {
    id: 'region',
    label: 'Region',
    multiple: true,
    options: [
      { value: 'caribbean', label: 'Caribbean' },
      { value: 'europe', label: 'Europe' },
      { value: 'africa', label: 'Africa' },
    ],
  },
]

/** One offers list, drawn in whichever state the page is in. */
function OffersPage({ status, offers }: { status: DataListStatus; offers: Offer[] }) {
  const [filterState, setFilterState] = useState<SearchFilterState>({ search: '', filters: {} })

  return (
    <PageShell>
      <PageHeader
        title="Offers"
        description="Current client offers and advisor incentives from Ensemble partners."
      />
      <DataList<Offer>
        filters={FILTERS}
        filterState={filterState}
        onFilterChange={setFilterState}
        searchPlaceholder="Search offers"
        status={status}
        items={offers}
        getKey={(offer) => offer.id}
        renderItem={(offer) => (
          <ContentCard
            title={offer.title}
            href="#"
            eyebrow={offer.dates}
            badge={<Tag variant="default">{offer.kind}</Tag>}
            description={
              <>
                <span className="text-label-14 text-foreground block">{offer.partner}</span>
                {offer.headline}
              </>
            }
            media={
              <Image
                src={offer.image.src}
                alt={offer.image.alt}
                width={640}
                height={427}
                className="size-full object-cover"
              />
            }
          />
        )}
        summary={<p className="text-label-16">{`Results ${offers.length}`}</p>}
        emptyTitle="No offers right now"
        emptyDescription="New offers from partners appear here as soon as they're published."
        errorTitle="We couldn't load the offers"
      />
    </PageShell>
  )
}

const meta = {
  title: 'Patterns/Page states',
  component: OffersPage,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The four states every page that shows data must draw: loading, empty, error and success. Each one looks different, so a reader always knows whether the list is still arriving, has nothing in it, or failed. Shown here on the offers list; every directory, catalogue and admin list does the same.

**Built from** \`PageShell\`, \`PageHeader\`, \`DataList\` (which draws \`SearchFilterBar\`, \`CardGridSkeleton\`, \`EmptyState\`, \`CardGrid\` and \`DataPagination\`), \`ContentCard\`, \`Tag\`

**Rules**

- Loading, empty, error and success are four distinct rendered states, never "loading or nothing".
- Use \`EmptyState\` for nothing to show; never wrap it in a new component per page.
- Every grid of cards is a \`MasonryGrid\` or a component built on it, such as \`CardGrid\`.
- A route that fails to render shows \`RouteError\`, with the shell still usable around it.
`,
      },
    },
  },
  args: { status: 'success', offers: OFFERS },
} satisfies Meta<typeof OffersPage>

export default meta
type Story = StoryObj<typeof meta>

/** The list is on its way: skeleton cards hold the grid's shape, and the filters stay in place. */
export const Loading: Story = {
  args: { status: 'loading', offers: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Offers' })).toBeVisible()
    await expect(canvas.queryByText('No offers right now')).toBeNull()
    await expect(canvas.queryByRole('link')).toBeNull()
  },
}

/** The read worked and there is nothing to show: say so, and say what will appear here. */
export const Empty: Story = {
  args: { offers: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No offers right now')).toBeVisible()
  },
}

/** The read failed: a different icon and message from the empty state, never a blank page. */
export const ErrorState: Story = {
  name: 'Error',
  args: { status: 'error', offers: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("We couldn't load the offers")).toBeVisible()
    await expect(canvas.queryByText('No offers right now')).toBeNull()
  },
}

/** The offers, with the result count above the grid. */
export const Success: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Results 6')).toBeVisible()
    await expect(canvas.getAllByRole('link')).toHaveLength(6)
  },
}
