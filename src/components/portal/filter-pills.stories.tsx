import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'

import type { FilterDef, SearchFilterState } from './search-filter-bar'
import { FilterPills } from './filter-pills'

const filters: FilterDef[] = [
  {
    id: 'type',
    label: 'Type',
    multiple: true,
    options: [
      { value: 'hotel', label: 'Hotel & Resort' },
      { value: 'cruise', label: 'Cruise' },
      { value: 'air', label: 'Air' },
      { value: 'dmc', label: 'DMC' },
    ],
  },
  {
    id: 'region',
    label: 'Region',
    multiple: true,
    options: [
      { value: 'na', label: 'North America' },
      { value: 'eu', label: 'Europe' },
      { value: 'apac', label: 'Asia Pacific' },
    ],
  },
]

const meta = {
  title: 'Table & List/FilterPills',
  component: FilterPills,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The row of active filters: one removable \`Tag\` per selected option, then a "Clear all" button, which keeps the search text. It reads the same \`{ search, filters }\` state that \`SearchFilterBar\` emits and is controlled: removing a pill emits the next state through \`onChange\`. With no filter selected it renders nothing.

**Use it for** showing what is filtered, directly above a \`DataList\` or \`DataTable\`, as on the calendar page. Pass the bar's own \`filters\` definitions, so each pill shows its option's label.

**Don't use it for** choosing filters (use \`SearchFilterBar\`) or tags that are not filters (use \`TagList\`).

**Accessibility** Each pill's remove control is a \`button\` labelled "Remove filter" followed by the option's label, and "Clear all" is a \`button\`. Both labels follow the reader's language.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { filters, value: { search: '', filters: {} }, onChange: () => {} },
} satisfies Meta<typeof FilterPills>

export default meta
type Story = StoryObj<typeof meta>

/** Active-filter chips reflecting `{ search, filters }`; each pill and "Clear all" mutate the state. */
export const ActiveFilters: Story = {
  render: () => {
    const [state, setState] = useState<SearchFilterState>({
      search: '',
      filters: { type: ['hotel', 'cruise'], region: ['na'] },
    })
    return <FilterPills filters={filters} value={state} onChange={setState} />
  },
}

/** Renders nothing when no filters are active. */
export const Empty: Story = {}
