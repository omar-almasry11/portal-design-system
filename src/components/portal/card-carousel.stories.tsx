import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Button } from '@/components/ui/button'
import { CardCarousel } from './card-carousel'
import { ContentCard } from './content-card'

// Invented promotions that stand in for the advertisements editors add in the CMS.
const offers = [
  {
    title: 'Save Up to 40% on All-Inclusive Beach Resorts',
    description:
      'Plan your client’s escape with savings of up to 40% and extra perks at select all-inclusive resorts this fall and winter.',
    mediaLabel: 'Roomwise',
  },
  {
    title: 'Opaline Cruises: Partner of the Month Offers',
    description:
      'Celebrate Opaline Cruises as Partner of the Month and give your clients more reasons to sail in luxury.',
    mediaLabel: 'Opaline Cruises',
  },
  {
    title: 'Spring Sailings',
    description: 'Don’t miss the boat. Staterooms are filling fast.',
    mediaLabel: 'Spring Sailings',
  },
]

const slides = offers.map((offer) => (
  <ContentCard
    key={offer.title}
    title={offer.title}
    description={offer.description}
    clampDescription={false}
    mediaLabel={offer.mediaLabel}
    mediaAspect="wide"
    footer={
      <div>
        <Button>Learn more</Button>
      </div>
    }
  />
))

const meta = {
  title: 'Container/CardCarousel',
  component: CardCarousel,
  parameters: {
    docs: {
      description: {
        component: `A one-card-at-a-time slider for promotional cards, such as a home page's advertisement slider.
Slides cross-fade; arrows sit over the slide and dots under its media. A single slide has neither.

**Use it for** the home page's advertisement slider, with one \`ContentCard\` per slide.

**Don't use it for** a set of cards a reader should see together (use \`CardGrid\`), or one
promotion (use \`ContentCard\` or \`Banner\`).

**Accessibility** It is a region with the role description "carousel", named by \`label\`
("Featured" by default). The arrows and dots are labelled buttons, and the current dot carries
\`aria-current\`. Slides that are not showing are \`inert\`, so focus never lands off screen. Autoplay
pauses on hover and focus, stops after any interaction and never runs under reduced motion.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  args: { slides, mediaAspect: 'wide' },
} satisfies Meta<typeof CardCarousel>

export default meta
type Story = StoryObj<typeof meta>

/** Arrows over the image, dots under the media inside the card; region named "Featured" by default. */
export const Default: Story = {}

/** Advances every five seconds; pauses on hover or focus, and is off under reduced motion. */
export const Autoplay: Story = {
  args: { autoplay: true },
}

/** A single slide renders without arrows or dots. */
export const SingleSlide: Story = {
  args: { slides: slides.slice(0, 1) },
}

/** A heading on the block names the region instead of the default label. */
export const Labelled: Story = {
  args: { label: 'Partner offers' },
}

export const French: Story = {
  globals: { locale: 'fr' },
}
