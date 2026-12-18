import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ContentCard } from './content-card'
import { DataList, type DataListStatus } from './data-list'
import type { FilterDef, SearchFilterState } from './search-filter-bar'

type Partner = { id: string; name: string; tagline: string }

const partners: Partner[] = [
  { id: 'quillmere', name: 'Quillmere Bayfront Hotel', tagline: 'Coastal stays, done properly.' },
  { id: 'riverwyn', name: 'Riverwyn Waterways', tagline: 'Slow rivers, long views.' },
  { id: 'opaline', name: 'Opaline Cruises', tagline: 'Quiet luxury at sea.' },
  { id: 'ironvale', name: 'Ironvale Rail', tagline: 'Ride the long way.' },
]

const filterDefs: FilterDef[] = [
  {
    id: 'type',
    label: 'Type',
    options: [
      { value: 'all', label: 'All' },
      { value: 'hotel', label: 'Hotel/Resort' },
      { value: 'cruise', label: 'Cruise' },
    ],
  },
  {
    id: 'country',
    label: 'Country',
    multiple: true,
    options: [
      { value: 'canada', label: 'Canada', count: 8 },
      { value: 'us', label: 'United States', count: 24 },
    ],
  },
]

function Demo({ status = 'success', empty = false }: { status?: DataListStatus; empty?: boolean }) {
  const [state, setState] = useState<SearchFilterState>({ search: '', filters: {} })
  return (
    <DataList<Partner>
      filters={filterDefs}
      filterState={state}
      onFilterChange={setState}
      searchPlaceholder="Search..."
      status={status}
      items={empty ? [] : partners}
      getKey={(p) => p.id}
      renderItem={(p) => (
        <ContentCard href="#" title={p.name} mediaLabel={p.name} description={p.tagline} />
      )}
      page={1}
      pageCount={1}
    />
  )
}

const meta = {
  title: 'Table & List/DataList',
  component: Demo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The directory pattern: a \`SearchFilterBar\`, a responsive card grid and \`DataPagination\`, with loading, error, empty and success states. It is presentational: pass \`items\`, \`status\` and \`page\`; filtering, sorting and paging happen on the server (\`mp-core\`), never here.

**Use it for** a searchable directory of cards. \`featured\` puts one card first in the grid, \`summary\` adds a line such as "Results 11" above it, and \`columns\` sets the most cards per row (3 by default).

**Don't use it for** rows with columns to compare or sort: use \`DataTable\`.

**Accessibility** Loading shows skeleton cards; error and empty show an \`EmptyState\` with a title and a description in text. Keyboard behaviour is that of its parts, in order: the search box and filter dropdowns of \`SearchFilterBar\`, your cards, then the pagination.
`,
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    status: { control: 'inline-radio', options: ['success', 'loading', 'error'] },
    empty: { control: 'boolean' },
  },
  args: { status: 'success', empty: false },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}
export const Loading: Story = { args: { status: 'loading' } }
export const ErrorState: Story = { args: { status: 'error' } }
export const Empty: Story = { args: { empty: true } }
