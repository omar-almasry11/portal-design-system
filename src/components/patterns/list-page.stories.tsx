import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, waitFor } from 'storybook/test'

import { CardGrid } from '@/components/portal/card-grid'
import { DataPagination } from '@/components/portal/data-pagination'
import { EmptyState } from '@/components/portal/empty-state'
import { FilterPills } from '@/components/portal/filter-pills'
import { PageHeader } from '@/components/portal/page-header'
import { PageShell } from '@/components/portal/page-shell'
import { PartnerCard } from '@/components/portal/partner-card'
import { PlaceholderLogo } from '@/components/portal/placeholder-logo'
import {
  SearchFilterBar,
  type FilterDef,
  type SearchFilterState,
} from '@/components/portal/search-filter-bar'

type Partner = {
  id: string
  name: string
  type: 'cruise' | 'hotel' | 'tour' | 'air'
  country: 'CA' | 'US' | 'IT' | 'KE'
  place: string
  strategic?: boolean
}

const TYPE_LABELS: Record<Partner['type'], string> = {
  cruise: 'Cruise',
  hotel: 'Hotel / Resort',
  tour: 'Tour Operator',
  air: 'Air',
}

const PARTNERS: Partner[] = [
  {
    id: 'p1',
    name: 'Harbourline Cruises',
    type: 'cruise',
    country: 'US',
    place: 'Miami, United States',
    strategic: true,
  },
  {
    id: 'p2',
    name: 'Palmera Resorts',
    type: 'hotel',
    country: 'US',
    place: 'San Diego, United States',
  },
  { id: 'p3', name: 'Acacia Trails', type: 'tour', country: 'KE', place: 'Nairobi, Kenya' },
  {
    id: 'p4',
    name: 'Northwind Voyages',
    type: 'cruise',
    country: 'CA',
    place: 'Vancouver, Canada',
  },
  { id: 'p5', name: 'Solana Hotels', type: 'hotel', country: 'IT', place: 'Florence, Italy' },
  {
    id: 'p6',
    name: 'Maple Crest Air',
    type: 'air',
    country: 'CA',
    place: 'Toronto, Canada',
    strategic: true,
  },
  { id: 'p7', name: 'Tessera Journeys', type: 'tour', country: 'IT', place: 'Rome, Italy' },
  {
    id: 'p8',
    name: 'Coral Bay Holidays',
    type: 'tour',
    country: 'US',
    place: 'Honolulu, United States',
  },
  { id: 'p9', name: 'Lakeshore Inns', type: 'hotel', country: 'CA', place: 'Kelowna, Canada' },
  {
    id: 'p10',
    name: 'Bluewater River Cruises',
    type: 'cruise',
    country: 'IT',
    place: 'Venice, Italy',
  },
]

const FILTERS: FilterDef[] = [
  {
    id: 'type',
    label: 'Type',
    options: Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })),
  },
  {
    id: 'country',
    label: 'Country',
    multiple: true,
    optionIcon: 'country-flag',
    options: [
      { value: 'CA', label: 'Canada' },
      { value: 'IT', label: 'Italy' },
      { value: 'KE', label: 'Kenya' },
      { value: 'US', label: 'United States' },
    ],
  },
]

const PAGE_SIZE = 6

/**
 * Stands in for the server, which sends a real page the matching partners and the page count. A
 * portal page never filters or counts a list in the browser; a story has no server to ask.
 */
function matchingPartners({ search, filters }: SearchFilterState) {
  const term = search.trim().toLowerCase()
  const types = filters.type ?? []
  const countries = filters.country ?? []
  return PARTNERS.filter(
    (partner) =>
      (!term || partner.name.toLowerCase().includes(term)) &&
      (types.length === 0 || types.includes(partner.type)) &&
      (countries.length === 0 || countries.includes(partner.country)),
  )
}

/** The partner directory. On the real page `state` and `page` are the address's query string. */
function PartnerDirectory({ initialState }: { initialState: SearchFilterState }) {
  const [state, setState] = useState(initialState)
  const [page, setPage] = useState(1)

  const changeState = (next: SearchFilterState) => {
    setState(next)
    setPage(1)
  }

  const matches = matchingPartners(state)
  const pageCount = Math.ceil(matches.length / PAGE_SIZE)
  const partners = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <PageShell>
      <PageHeader
        title="Partner directory"
        description="Find the cruise lines, hotels, tour operators and airlines the network works with."
      />
      <div className="space-y-grid">
        <SearchFilterBar
          filters={FILTERS}
          value={state}
          onChange={changeState}
          searchPlaceholder="Search partners"
        />
        <FilterPills filters={FILTERS} value={state} onChange={changeState} />

        {partners.length === 0 ? (
          <EmptyState
            title="No partners found"
            description="Try a different name, or remove a filter."
          />
        ) : (
          <>
            <p className="text-label-16">{`Results ${matches.length}`}</p>
            <CardGrid className="mb-12 auto-rows-fr">
              {partners.map((partner) => (
                <PartnerCard
                  key={partner.id}
                  href="#"
                  name={partner.name}
                  typeLabel={TYPE_LABELS[partner.type]}
                  tagline={partner.place}
                  badges={partner.strategic ? ['strategic-partner'] : []}
                  logo={<PlaceholderLogo name={partner.name} />}
                />
              ))}
            </CardGrid>
            <DataPagination page={page} pageCount={pageCount} onPageChange={setPage} />
          </>
        )}
      </div>
    </PageShell>
  )
}

const meta = {
  title: 'Patterns/List page',
  component: PartnerDirectory,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
A directory page: a collection of records with a search, filters and pagination. The partner directory, offers, the training catalogue and the admin user list are all built this way. Shown here as the partner directory.

**Built from** \`PageShell\`, \`PageHeader\`, \`SearchFilterBar\`, \`FilterPills\`, \`CardGrid\`, \`PartnerCard\`, \`PlaceholderLogo\`, \`DataPagination\`, \`EmptyState\`

**Rules**

- The address is the source of truth for the search, the filters and the page, so a shared link shows the same results.
- The list and its counts come from the server; the browser never filters or counts a full list.
- Use the shared pagination; don't build a new pager for a page.
- A list of like cards is a \`CardGrid\`, never a raw \`grid grid-cols-*\`.
- Loading, empty, error and success each render distinctly.
`,
      },
    },
  },
  args: { initialState: { search: '', filters: {} } },
} satisfies Meta<typeof PartnerDirectory>

export default meta
type Story = StoryObj<typeof meta>

/** Every partner, six to a page; the pager moves to the rest. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('Results 10')).toBeVisible()
    await expect(canvas.getByRole('heading', { name: 'Harbourline Cruises' })).toBeVisible()

    await userEvent.click(canvas.getByRole('link', { name: '2' }))

    await waitFor(() =>
      expect(canvas.getByRole('heading', { name: 'Bluewater River Cruises' })).toBeVisible(),
    )
    await expect(canvas.queryByRole('heading', { name: 'Harbourline Cruises' })).toBeNull()
  },
}

/** A type and a country chosen: each shows as a pill, and removing a pill widens the list again. */
export const Filtered: Story = {
  args: { initialState: { search: '', filters: { type: ['cruise'], country: ['CA'] } } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('Results 1')).toBeVisible()
    await expect(canvas.getByRole('heading', { name: 'Northwind Voyages' })).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: 'Remove filter Canada' }))

    await waitFor(() => expect(canvas.getByText('Results 3')).toBeVisible())
    await expect(canvas.queryByRole('button', { name: 'Remove filter Canada' })).toBeNull()
  },
}

/** Nothing matches: the empty state says so, and the pills stay so a filter can be removed. */
export const NoResults: Story = {
  name: 'No results',
  args: { initialState: { search: 'rail', filters: { type: ['air'] } } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('No partners found')).toBeVisible()

    await userEvent.clear(canvas.getByRole('searchbox'))

    await waitFor(() =>
      expect(canvas.getByRole('heading', { name: 'Maple Crest Air' })).toBeVisible(),
    )
  },
}
