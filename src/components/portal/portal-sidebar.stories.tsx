import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { Input } from '@/components/ui/input'

import { sampleMainNav, sampleUtilityNav } from './fixtures/sample-nav'
import { PortalSidebar, SidebarNav } from './portal-sidebar'

const meta = {
  title: 'Navigation/PortalSidebar',
  component: PortalSidebar,
  args: { main: sampleMainNav, utility: sampleUtilityNav, landing: '/home' },
  parameters: {
    docs: {
      description: {
        component: `The persistent menu down the left of the portal from \`md\` up: the logo (a link to the user's
landing page), an optional search box, and the menu. Below \`md\` it is hidden, and the header shows the
same \`SidebarNav\` in a sheet.

**Use it for** the application shell only. The menu is data (\`NavItem[]\`: a label, an address, a
Lucide icon and optional children). Pass \`pages\`, the addresses the server says the user may open, and
only those links show; nothing is hidden by a check in the browser.

**Don't use it for** moving between the pages of one section (use \`RouteTabs\`).

**Accessibility** The main and the help links are two \`nav\` landmarks with different names. The
current page's link carries \`aria-current="page"\`, one per list. A group is a \`Collapsible\` button.
A link that opens a new tab says so to screen readers.`,
      },
    },
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/home' } },
    // The shell wraps every page, so an axe violation here is a violation everywhere.
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof PortalSidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** With a search box under the logo. */
export const WithSearch: Story = {
  args: { search: <Input type="search" aria-label="Search" placeholder="Search" /> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('searchbox', { name: 'Search' })).toBeVisible()
  },
}

export const ActiveMarketing: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/marketing' } },
  },
}

/** The nav list on its own (as reused inside the mobile sheet). */
export const NavList: StoryObj = {
  render: () => (
    <div className="bg-sidebar h-[560px] w-72 p-4">
      <SidebarNav main={sampleMainNav} utility={sampleUtilityNav} />
    </div>
  ),
}

/**
 * A user who may open a few pages: only those links show, and Partner Programs keeps only its
 * allowed child.
 */
export const OnlyAllowedPages: Story = {
  args: { pages: ['/home', '/partners', '/partner-programs/cruise', '/help'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Partners' })).toBeVisible()
    await expect(canvas.queryByRole('link', { name: 'Marketing' })).toBeNull()
    await expect(canvas.queryByRole('link', { name: 'Getting Started' })).toBeNull()
  },
}

/** A group opens on its own when the current page is one of its children. */
export const OpenGroup: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/partner-programs/cruise' } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Cruise' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  },
}
