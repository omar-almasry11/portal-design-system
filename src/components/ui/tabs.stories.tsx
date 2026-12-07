import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { FileText, Megaphone, Users } from 'lucide-react'
import { expect, waitFor } from 'storybook/test'

import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  subcomponents: { TabsList, TabsTrigger, TabsContent },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Switches between panels on the same page, without changing the address. It looks the same as \`RouteTabs\`, the underline tabs on portal pages. No portal page uses it yet: sections with their own address use \`RouteTabs\`.

**Use it for** a few short views of one thing that need no link of their own, such as the summary and terms of an offer.

**Don't use it for** sections that have their own address (use \`RouteTabs\`), a setting or filter choice (use \`ToggleGroup\`), or sections a reader may want open together (use \`Accordion\`).

**Accessibility** Radix gives the parts the \`tablist\`, \`tab\` and \`tabpanel\` roles and marks the current tab with \`aria-selected\`. The tab list is one Tab stop: the left and right arrow keys move between tabs and show their panel, Home and End jump to the ends, and a disabled tab is skipped.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { defaultValue: 'summary' },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

/** One panel at a time. A click, or the arrow keys, moves to another tab. */
export const Default: Story = {
  render: (args) => (
    <Tabs {...args} className="w-96">
      <TabsList aria-label="Offer details">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="commission">Commission</TabsTrigger>
        <TabsTrigger value="terms">Terms</TabsTrigger>
      </TabsList>
      <TabsContent value="summary" className="text-copy-14">
        Mediterranean spring sailings from Aurelia Cruises, with seven and ten night routes.
      </TabsContent>
      <TabsContent value="commission" className="text-copy-14">
        Bonus commission on balcony suites booked before the end of March.
      </TabsContent>
      <TabsContent value="terms" className="text-copy-14">
        New bookings only. The offer cannot be combined with group rates.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('tab', { name: 'Summary' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent(/Mediterranean spring sailings/)

    await userEvent.click(canvas.getByRole('tab', { name: 'Commission' }))
    await waitFor(() => expect(canvas.getByRole('tabpanel')).toHaveTextContent(/Bonus commission/))

    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() =>
      expect(canvas.getByRole('tab', { name: 'Terms' })).toHaveAttribute('aria-selected', 'true'),
    )
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent(/New bookings only/)
  },
}

/** A disabled tab is dimmed, cannot be chosen and is skipped by the arrow keys. */
export const WithDisabledTab: Story = {
  render: (args) => (
    <Tabs {...args} className="w-96">
      <TabsList aria-label="Offer details">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="documents" disabled>
          Documents
        </TabsTrigger>
        <TabsTrigger value="terms">Terms</TabsTrigger>
      </TabsList>
      <TabsContent value="summary" className="text-copy-14">
        Third night on the house at Harbourline Hotels, for city stays of three nights or more.
      </TabsContent>
      <TabsContent value="documents" className="text-copy-14">
        The partner has not shared any documents for this offer.
      </TabsContent>
      <TabsContent value="terms" className="text-copy-14">
        Subject to availability. Not valid over public holidays.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('tab', { name: 'Documents' })).toBeDisabled()

    await userEvent.click(canvas.getByRole('tab', { name: 'Summary' }))
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() =>
      expect(canvas.getByRole('tab', { name: 'Terms' })).toHaveAttribute('aria-selected', 'true'),
    )
  },
}

/** An icon before each label. */
export const WithIcons: Story = {
  args: { defaultValue: 'advisors' },
  render: (args) => (
    <Tabs {...args} className="w-96">
      <TabsList aria-label="Agency">
        <TabsTrigger value="advisors">
          <Users aria-hidden="true" />
          Advisors
        </TabsTrigger>
        <TabsTrigger value="offers">
          <Megaphone aria-hidden="true" />
          Offers
        </TabsTrigger>
        <TabsTrigger value="documents">
          <FileText aria-hidden="true" />
          Documents
        </TabsTrigger>
      </TabsList>
      <TabsContent value="advisors" className="text-copy-14">
        Four advisors work at Northwind Travel.
      </TabsContent>
      <TabsContent value="offers" className="text-copy-14">
        Twelve partner offers are open to this agency.
      </TabsContent>
      <TabsContent value="documents" className="text-copy-14">
        The membership agreement and two commission statements.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Offers' }))
    await waitFor(() => expect(canvas.getByRole('tabpanel')).toHaveTextContent(/Twelve partner/))
  },
}
