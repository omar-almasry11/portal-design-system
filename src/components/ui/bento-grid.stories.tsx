import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ContentCard } from '@/components/portal/content-card'
import { Card, CardContent, CardHeader } from './card'
import { BentoGrid, BentoGridItem } from './bento-grid'

const meta = {
  title: 'Layout/BentoGrid',
  component: BentoGrid,
  subcomponents: { BentoGridItem },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `A content-sized card grid: one track on mobile, two on tablet, four on wide screens. The grid owns the tracks and the gap; each \`BentoGridItem\` chooses its footprint with \`size\` (\`standard\`, \`wide\`, \`tall\`, \`feature\` or \`full\`).

**Use it for** an editorial composition where cards differ in importance, such as a feature card beside smaller resource and event cards.

**Don't use it for** a list of like records such as partners or offers; use \`CardGrid\`, which packs cards without empty space under a short one.

**Accessibility** A size changes only the grid span, so cards keep their DOM order for reading and tabbing. It renders \`div\`s; pass \`asChild\` to make the grid a \`ul\` and an item a \`Card\`, \`li\`, \`article\` or link without an extra wrapper.`,
      },
    },
  },
  tags: ['autodocs'],
  args: { children: null },
} satisfies Meta<typeof BentoGrid>

export default meta
type Story = StoryObj<typeof meta>

export const EditorialCards: Story = {
  render: () => (
    <div className="max-w-wide mx-auto">
      <BentoGrid>
        <BentoGridItem size="feature" asChild>
          <Card className="h-full justify-between">
            <CardHeader>
              <p className="text-label-12 text-foreground-secondary">FEATURED</p>
              <h3 className="text-heading-32 text-foreground mt-3">A stronger member experience</h3>
              <p className="text-copy-16 text-foreground-secondary max-w-reading mt-3">
                The feature card has more room because its content and importance call for it.
              </p>
            </CardHeader>
            <CardContent>
              <div className="bg-brand-subtle text-brand p-card rounded-lg">
                <p className="text-label-14">Member-first design</p>
                <p className="text-copy-14 mt-2">
                  One connected place for guidance, tools and opportunities.
                </p>
              </div>
            </CardContent>
          </Card>
        </BentoGridItem>
        <BentoGridItem asChild>
          <Card className="h-full">
            <CardHeader>
              <p className="text-label-12 text-foreground-secondary">RESOURCES</p>
              <h3 className="text-heading-20 text-foreground mt-3">Find a guide</h3>
            </CardHeader>
            <CardContent className="text-copy-14 text-foreground-secondary">
              Browse practical advice for your next step.
            </CardContent>
          </Card>
        </BentoGridItem>
        <BentoGridItem asChild>
          <Card className="h-full">
            <CardHeader>
              <p className="text-label-12 text-foreground-secondary">UPCOMING</p>
              <h3 className="text-heading-20 text-foreground mt-3">Events</h3>
            </CardHeader>
            <CardContent className="text-copy-14 text-foreground-secondary">
              Learn alongside the Ensemble community.
            </CardContent>
          </Card>
        </BentoGridItem>
        <BentoGridItem size="wide" asChild>
          <Card className="h-full">
            <CardHeader>
              <p className="text-label-12 text-foreground-secondary">PARTNERS</p>
              <h3 className="text-heading-24 text-foreground mt-3">New opportunities to explore</h3>
            </CardHeader>
            <CardContent className="text-copy-14 text-foreground-secondary">
              A wider card gives a shorter announcement a clear place in the same composition.
            </CardContent>
          </Card>
        </BentoGridItem>
      </BentoGrid>
    </div>
  ),
}

export const ContentDrivenHeights: Story = {
  render: () => (
    <div className="max-w-wide mx-auto">
      <BentoGrid>
        {[
          {
            title: 'Short update',
            copy: 'A brief card is allowed to stay brief.',
            size: 'standard',
          },
          {
            title: 'Deeper guidance',
            copy: 'A longer explanation can wrap naturally. The grid does not force a fixed card height, so content can grow without clipping or overflow.',
            size: 'wide',
          },
          { title: 'Quick link', copy: 'One useful destination.', size: 'standard' },
          {
            title: 'Full-width announcement',
            copy: 'A full card can introduce a new section or carry an important announcement while keeping the same gutter and surface language.',
            size: 'full',
          },
        ].map(({ title, copy, size }) => (
          <BentoGridItem key={title} size={size as 'standard' | 'wide' | 'full'} asChild>
            <Card>
              <CardHeader>
                <h3 className="text-heading-20 text-foreground">{title}</h3>
              </CardHeader>
              <CardContent className="text-copy-14 text-foreground-secondary">{copy}</CardContent>
            </Card>
          </BentoGridItem>
        ))}
      </BentoGrid>
    </div>
  ),
}

export const TallAndFullCards: Story = {
  render: () => (
    <div className="max-w-wide mx-auto">
      <BentoGrid>
        {[
          {
            title: 'Member spotlight',
            copy: 'A tall card gives a focused story its own vertical rhythm.',
            size: 'tall',
          },
          { title: 'News', copy: 'Latest updates.', size: 'standard' },
          { title: 'Tools', copy: 'Practical resources.', size: 'standard' },
          { title: 'Events', copy: 'Upcoming sessions.', size: 'standard' },
          {
            title: 'Partner opportunities',
            copy: 'The wide card takes two of the remaining tracks.',
            size: 'wide',
          },
          { title: 'Community', copy: 'Stay connected.', size: 'standard' },
          {
            title: 'A section-wide announcement',
            copy: 'The full card begins a new row and spans the available tracks.',
            size: 'full',
          },
        ].map(({ title, copy, size }) => (
          <BentoGridItem key={title} size={size as 'standard' | 'wide' | 'tall' | 'full'} asChild>
            <Card className="h-full">
              <CardHeader>
                <p className="text-label-12 text-foreground-secondary">{size.toUpperCase()}</p>
                <h3 className="text-heading-20 text-foreground mt-3">{title}</h3>
              </CardHeader>
              <CardContent className="text-copy-14 text-foreground-secondary">{copy}</CardContent>
            </Card>
          </BentoGridItem>
        ))}
      </BentoGrid>
    </div>
  ),
}

export const PortalContentCards: Story = {
  render: () => (
    <div className="max-w-wide mx-auto">
      <BentoGrid>
        <BentoGridItem size="feature">
          <ContentCard
            featured
            className="h-full"
            title="Partner of the month"
            eyebrow="Member spotlight"
            mediaLabel="Partner feature"
          />
        </BentoGridItem>
        <BentoGridItem>
          <ContentCard
            title="Member resources"
            description="Ideas and tools for your team."
            mediaLabel="Resources"
          />
        </BentoGridItem>
        <BentoGridItem>
          <ContentCard
            title="Upcoming events"
            description="Connect and learn together."
            mediaLabel="Events"
          />
        </BentoGridItem>
        <BentoGridItem size="wide">
          <ContentCard
            title="Explore our partners"
            description="Discover new opportunities across the network."
            mediaLabel="Partners"
            className="h-full"
          />
        </BentoGridItem>
      </BentoGrid>
    </div>
  ),
}
