import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { RouteTabs, type RouteTab } from './route-tabs'

const tabs: RouteTab[] = [
  { label: 'Overview', href: '/cruise' },
  { label: 'Hosted Cruises', href: '/cruise/hosted' },
  { label: 'Amenity Cruises', href: '/cruise/amenity' },
  { label: 'Themed Cruises', href: '/cruise/themed' },
]

const meta = {
  title: 'Navigation/RouteTabs',
  component: RouteTabs,
  parameters: {
    docs: {
      description: {
        component: `A route-driven tab bar: a row of links, one per tab, where each tab is its own URL and page. The
active tab is worked out from the current pathname, so tabs are deep-linkable.

**Use it for** the pages of one section, such as Learning, Marketing, Admin and a partner's pages.
Render it in the shared \`layout.tsx\` so it stays put while the page under it changes.

**Don't use it for** panels that switch inside one page (use \`Tabs\`), or for the main menu (use
\`PortalSidebar\`).

**Accessibility** It is deliberately a \`nav\` landmark of links, named by \`ariaLabel\`, not the ARIA
tablist pattern: each tab navigates, so Tab and Enter work as for any link. The active link
carries \`aria-current="page"\`, with an underline and heavier weight as well as colour.`,
      },
    },

    layout: 'padded',
    nextjs: { appDirectory: true, navigation: { pathname: '/cruise' } },
  },
  tags: ['autodocs'],
  args: { tabs, ariaLabel: 'Cruise program' },
} satisfies Meta<typeof RouteTabs>

export default meta
type Story = StoryObj<typeof meta>

/** Assert exactly one link is marked as the current page. */
async function expectActiveTab(canvasElement: HTMLElement, label: string) {
  const canvas = within(canvasElement)
  const links = canvas.getAllByRole('link')
  for (const link of links) {
    const shouldBeActive = link.textContent === label
    expect(link.getAttribute('aria-current')).toBe(shouldBeActive ? 'page' : null)
  }
}

/** On the index route, only the index tab is active. */
export const IndexTab: Story = {
  play: async ({ canvasElement }) => {
    await expectActiveTab(canvasElement, 'Overview')

    const inactiveTab = within(canvasElement).getByRole('link', { name: 'Hosted Cruises' })
    expect(inactiveTab).toHaveClass('hover:border-border-hover', 'hover:text-foreground')
    expect(inactiveTab).not.toHaveClass('hover:bg-surface-hover')
  },
}

/** On a child route, the matching child tab is active — not the index tab. */
export const NestedTab: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/cruise/hosted' } },
  },
  play: ({ canvasElement }) => expectActiveTab(canvasElement, 'Hosted Cruises'),
}

/** A sibling child route lights up its own tab. */
export const SiblingTab: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/cruise/themed' } },
  },
  play: ({ canvasElement }) => expectActiveTab(canvasElement, 'Themed Cruises'),
}

/** A deeper descendant keeps its nearest ancestor tab active. */
export const DeepChildKeepsNearestTabActive: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/cruise/hosted/details' } },
  },
  play: ({ canvasElement }) => expectActiveTab(canvasElement, 'Hosted Cruises'),
}

/** A trailing slash resolves the same as the clean path. */
export const TrailingSlash: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/cruise/amenity/' } },
  },
  play: ({ canvasElement }) => expectActiveTab(canvasElement, 'Amenity Cruises'),
}

/** An unrelated route leaves no tab active. */
export const NoMatch: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/somewhere-else' } },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const link of canvas.getAllByRole('link')) {
      expect(link.getAttribute('aria-current')).toBeNull()
    }
  },
}
