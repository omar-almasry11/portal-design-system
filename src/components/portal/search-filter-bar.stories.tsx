import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { SearchFilterBar, type FilterDef } from './search-filter-bar'

const filters: FilterDef[] = [
  {
    id: 'type',
    label: 'Type',
    options: [
      { value: 'all', label: 'All' },
      { value: 'hotel', label: 'Hotel/Resort' },
      { value: 'cruise', label: 'Cruise' },
      { value: 'air', label: 'Air' },
    ],
  },
  {
    id: 'country',
    label: 'Country',
    multiple: true,
    options: [
      { value: 'argentina', label: 'Argentina', count: 3 },
      { value: 'australia', label: 'Australia', count: 6 },
      { value: 'austria', label: 'Austria', count: 3 },
      { value: 'belgium', label: 'Belgium', count: 5 },
    ],
  },
  {
    id: 'destinations',
    label: 'Destinations',
    multiple: true,
    options: [
      { value: 'caribbean', label: 'Caribbean', count: 12 },
      { value: 'europe', label: 'Europe', count: 20 },
      { value: 'asia', label: 'Asia', count: 9 },
    ],
  },
]

const meta = {
  title: 'Table & List/SearchFilterBar',
  component: SearchFilterBar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A search box above a row of filter dropdowns. It works uncontrolled, or controlled when you pass \`value\`, which lets a parent keep the state in the URL. Every change emits the full \`{ search, filters }\` through \`onChange\`.

**Use it for** filtering a list: the admin users table, membership documents, the calendar's Type filter (\`showSearch={false}\`). A filter is single-select by default; \`multiple\` gives a checkbox list with a search box and a "Clear" control.

**Don't use it for** showing the active selection (use \`FilterPills\`) or fields saved with a record. \`DataList\` already includes this bar.

**Accessibility** Each filter is a \`button\` with \`aria-haspopup="listbox"\` and \`aria-expanded\`, opening a Radix popover that closes on Escape. The search box has \`type="search"\` and is named "Search" in the reader's language; pass \`searchLabel\` to name it more exactly.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { filters, searchPlaceholder: 'Search...' },
} satisfies Meta<typeof SearchFilterBar>

export default meta
type Story = StoryObj<typeof meta>

/** Single-select (Type) + multi-select with in-dropdown search and counts (Country, Destinations). */
export const Default: Story = {}

/** All filters single-select. */
export const SingleSelectOnly: Story = {
  args: {
    filters: filters.map((f) => ({ ...f, multiple: false, searchable: false })),
  },
}

/**
 * `optionIcon: 'country-flag'`: the options are ISO country codes, each with its flag, and the
 * picked country shows its flag in the closed box (the partner directory's Country filter).
 */
export const CountryFlags: Story = {
  args: {
    filters: [
      {
        id: 'country',
        label: 'Country',
        searchable: true,
        optionIcon: 'country-flag',
        options: [
          { value: 'CA', label: 'Canada' },
          { value: 'US', label: 'United States' },
          { value: 'FR', label: 'France' },
        ],
      },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Country' }))
    // The list opens in a portal, outside the canvas.
    const option = await within(document.body).findByRole('option', { name: 'France' })
    await expect(option.querySelector('img')?.getAttribute('src')).toBe('/flags/fr.svg')
    await userEvent.click(option)
    const trigger = canvas.getByRole('button', { name: 'France' })
    await expect(trigger.querySelector('img')?.getAttribute('src')).toBe('/flags/fr.svg')
  },
}
