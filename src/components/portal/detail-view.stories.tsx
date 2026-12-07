import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tag } from '@/components/ui/tag'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DetailView } from './detail-view'

const meta = {
  title: 'Layout/DetailView',
  component: DetailView,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `The record-detail shell: breadcrumbs, a header (media or logo, eyebrow, title, meta line, actions), optional sub-tabs, then the active tab's content as children. It wraps everything in a \`PageShell\` at the \`content\` width.

**Use it for** a page about one record, with or without sub-tabs, as the offer detail page does.

**Don't use it for** a profile page; those use \`ProfileHero\` with \`ProfileLayout\`. Its tabs are \`RouteTabs\`, where each tab is its own address, so do not use it for same-document tabs.

**Accessibility** The title is the page's \`h1\` inside a \`header\`. Breadcrumbs are a \`nav\` whose last item is marked \`aria-current="page"\`. Tabs are a \`nav\` of links named by \`tabsAriaLabel\`, the active one marked \`aria-current="page"\`; they are not an ARIA tablist.`,
      },
    },
    nextjs: { appDirectory: true, navigation: { pathname: '/partner/riverbend' } },
  },
  tags: ['autodocs'],
  args: {
    title: 'Riverbend Cruises',
    eyebrow: 'Cruise',
    media: (
      <Avatar className="size-14 rounded-lg">
        <AvatarFallback className="rounded-lg">RC</AvatarFallback>
      </Avatar>
    ),
    meta: 'Preferred Partner · River Cruise · 25+ ships',
    actions: (
      <>
        <Button variant="secondary" size="sm">
          Bookmark
        </Button>
        <Button size="sm">Book now</Button>
      </>
    ),
    breadcrumbs: [{ label: 'Partners', href: '/partners' }, { label: 'Riverbend Cruises' }],
    tabs: [
      { label: 'Details', href: '/partner/riverbend' },
      { label: 'Offers', href: '/partner/riverbend/offers' },
      { label: 'Training', href: '/partner/riverbend/training' },
      { label: 'Documents', href: '/partner/riverbend/documents' },
    ],
    children: (
      <Card>
        <CardContent>
          <p className="text-muted-foreground text-copy-14">
            River journeys, slowly told. River cruises across Europe, Asia, Egypt, and Colombia —
            the active tab’s content renders here.
          </p>
          <div className="mt-3 flex gap-2">
            <Tag variant="secondary">River</Tag>
            <Tag variant="secondary">Luxury</Tag>
          </div>
        </CardContent>
      </Card>
    ),
  },
} satisfies Meta<typeof DetailView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OnOffersTab: Story = {
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/partner/riverbend/offers' } },
  },
}
