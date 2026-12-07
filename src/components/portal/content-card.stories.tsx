import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Tag } from '@/components/ui/tag'
import { Button } from '@/components/ui/button'
import { ContentCard, MediaBox } from './content-card'

const meta = {
  title: 'Container/ContentCard',
  component: ContentCard,
  subcomponents: { MediaBox },
  parameters: {
    docs: {
      description: {
        component: `A card with media on top and a title, description and optional eyebrow, badge and footer below.
\`featured\` makes it large, with the text over the image. Without \`media\` it shows a labelled
placeholder (\`MediaBox\`).

**Use it for** offers, learning sessions, newsfeed posts, advertisements and the home page
promotions. \`mediaFit="contain"\` pads a brand logo.

**Don't use it for** a plain container (use \`Card\`), a titled page section (use \`SectionCard\`), or
a partner in the directory (use \`PartnerCard\`).

**Accessibility** The title is an \`h3\`. With \`href\` the whole card is one link, so do not also put
a button or link in \`footer\`; for a card with its own call to action, leave \`href\` out.
Alternative text for \`media\` is the caller's to supply.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'Seabright Harbour Hotel',
    mediaLabel: 'Seabright',
    description: 'Coastal stays with a view.',
  },
} satisfies Meta<typeof ContentCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The `badge` slot is generic — usable for a category tag, points, "New", etc. when needed. */
export const WithBadge: Story = {
  args: { badge: <Tag variant="secondary">Hotel/Resort</Tag> },
}

export const WithCta: Story = {
  args: {
    href: undefined,
    footer: (
      <Button size="sm" variant="secondary">
        View partner
      </Button>
    ),
  },
}

export const Clickable: Story = {
  args: { href: '#' },
}

/** Logo card — media padded/contained on cream. */
export const Logo: Story = {
  args: {
    title: 'Riverbend Cruises',
    mediaLabel: 'Riverbend Cruises',
    mediaFit: 'contain',
    description: 'River journeys, slowly told.',
  },
}

/** Featured — large, image-dominant, overlaid text (e.g. Partner of the Month). */
export const Featured: Story = {
  args: {
    featured: true,
    title: 'Vista Voyages Group — Partner of the Month',
    mediaLabel: 'Vista & Jade',
    badge: <Tag variant="promo">Partner of the Month</Tag>,
    description: 'Turn your Vista and Jade bookings into an unforgettable reward.',
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

/**
 * No title: the image carries it (a home page hero). The call to action is a button, so the
 * card itself is not a link. The wrapper `div` keeps the button at its own width.
 */
export const WithoutTitle: Story = {
  args: {
    title: undefined,
    eyebrow: undefined,
    badge: undefined,
    mediaLabel: 'Spring Sailings',
    description: 'Don’t miss the boat. Staterooms are filling fast.',
    footer: (
      <div>
        <Button>Register now</Button>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-[36rem]">
        <Story />
      </div>
    ),
  ],
}

/** A full-width promotion shows its whole description (a Partner of the Month promotion). */
export const FullDescription: Story = {
  args: {
    title: 'Opaline Cruises: Partner of the Month Offers',
    eyebrow: undefined,
    badge: undefined,
    mediaLabel: 'Opaline Cruises',
    clampDescription: false,
    description:
      'Celebrate Opaline Cruises as Partner of the Month and give your clients more reasons to sail in luxury. Enjoy member savings, plus onboard credit or a group sailing on select voyages. Plus, for every Opaline booking you make in October, you’ll be entered for a chance to win a gift basket and gift card!',
    footer: (
      <div>
        <Button>Learn more</Button>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-[36rem]">
        <Story />
      </div>
    ),
  ],
}

/** A 2:1 media frame for advertisement artwork, so logos at its edges are not cropped. */
export const WideMedia: Story = {
  args: {
    mediaAspect: 'wide',
    mediaLabel: 'Advertisement (1200×600)',
    title: 'Save Up to 40% on All-Inclusive Beach Resorts',
    eyebrow: undefined,
    badge: undefined,
  },
  decorators: [
    (Story) => (
      <div className="w-[36rem]">
        <Story />
      </div>
    ),
  ],
}
