import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { getRouter } from '@storybook/nextjs-vite/navigation.mock'
import { expect, screen } from 'storybook/test'

import { SearchParamSelect } from './search-param-select'

const orderings = [
  { value: 'newest', label: 'Date: Newest to Oldest' },
  { value: 'oldest', label: 'Date: Oldest to Newest' },
]

const meta = {
  title: 'Form Controls/SearchParamSelect',
  component: SearchParamSelect,
  parameters: {
    layout: 'padded',
    nextjs: { appDirectory: true, navigation: { pathname: '/notifications' } },
    docs: {
      description: {
        component: `
A select that writes its choice to one query-string key and navigates, so the server renders the page for that choice and the address can be shared. It keeps the current path, and with no value in the address it shows the first option.

**Use it for** one page-level choice the server acts on, such as the sort order on Notifications (\`?ordering=oldest\`).

**Don't use it for** a field in a form, which is a plain \`Select\`. For search plus several filters over a list, use \`SearchFilterBar\`.

**Accessibility** It is the library \`Select\`: it opens with Enter, Space or the arrow keys and closes with Escape. It has no visible label, so \`ariaLabel\` is required and names the control. The placeholder shown while it loads is hidden from screen readers.
        `,
      },
    },
  },
  tags: ['autodocs'],
  args: { param: 'ordering', ariaLabel: 'Sort by', options: orderings },
} satisfies Meta<typeof SearchParamSelect>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Nothing in the address yet: the first option shows as selected. Choosing another navigates to
 * the same path with the choice in the query string.
 */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Sort by' })
    await expect(trigger).toHaveTextContent('Date: Newest to Oldest')

    await userEvent.click(trigger)
    // The list opens in a portal, outside the story's canvas.
    await userEvent.click(await screen.findByRole('option', { name: 'Date: Oldest to Newest' }))
    await expect(getRouter().push).toHaveBeenCalledWith('/notifications?ordering=oldest')
  },
}

/** The address already carries a choice (`?ordering=oldest`), so that option is selected. */
export const SelectedFromAddress: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/notifications', query: { ordering: 'oldest' } },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent(
      'Date: Oldest to Newest',
    )
  },
}

/** Picking which record a page shows: a partner user with several partner profiles. */
export const RecordSwitcher: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/partner-profile/offers', query: { partner: 'p-204' } },
    },
  },
  args: {
    param: 'partner',
    ariaLabel: 'Partner profile',
    options: [
      { value: 'p-117', label: 'Azurine Coast River Cruises' },
      { value: 'p-204', label: 'Northwind Expedition Voyages' },
      { value: 'p-318', label: 'Saffronwick Rail Journeys' },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Partner profile' })
    await expect(trigger).toHaveTextContent('Northwind Expedition Voyages')

    await userEvent.click(trigger)
    await userEvent.click(
      await screen.findByRole('option', { name: 'Azurine Coast River Cruises' }),
    )
    // The sub-route is kept: only the query string changes.
    await expect(getRouter().push).toHaveBeenCalledWith('/partner-profile/offers?partner=p-117')
  },
}

/** A long label is cut short with an ellipsis inside the trigger; the open list shows it whole. */
export const LongLabels: Story = {
  args: {
    param: 'partner',
    ariaLabel: 'Partner profile',
    options: [
      {
        value: 'p-501',
        label: 'Meridale Collection of Boutique Hotels, Resorts and Private Island Retreats',
      },
      { value: 'p-502', label: 'Larkwhistle Lodges' },
    ],
  },
}

/** No options: nothing is rendered. */
export const NoOptions: Story = {
  args: { options: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('combobox')).toBeNull()
  },
}
