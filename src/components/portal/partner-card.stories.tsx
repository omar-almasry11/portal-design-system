import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Image from 'next/image'

import { badgeShape, badgeVariantList } from './badge'
import { PartnerCard, PartnerSpotlightCard } from './partner-card'
import { PlaceholderLogo } from './placeholder-logo'

const meta = {
  title: 'Features/Partners/PartnerCard',
  component: PartnerCard,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `A partner in the directory: the logo centred on the card, designation badges in the top-right corner, then the name, the partner type and a tagline of up to two lines. With \`href\` the whole card is one link.

**Use it for** partner listings in a \`CardGrid\`, as the partner directory does. Pass a logo image that caps its own size, or a \`PlaceholderLogo\`; set \`logoFit="cover"\` for a partner that only has a photo.

**Don't use it for** the Partner of the Month (use \`PartnerSpotlightCard\`) or for an offer or article (use \`ContentCard\`).

**Accessibility** The name is an \`h3\`. A linked card is one link around the whole card and one tab stop. The logo's text alternative comes from the image you pass.`,
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
  args: {
    name: 'Riverwyn Waterways',
    typeLabel: 'Cruise',
    tagline: 'Slow rivers, long views.',
    href: '#',
    logo: <PlaceholderLogo name="Riverwyn Waterways" />,
  },
} satisfies Meta<typeof PartnerCard>

export default meta
type Story = StoryObj<typeof meta>

/** Logo straight on the card (transparent background), then name, type and tagline. */
export const Default: Story = {}

/** A Strategic Partner: the pill sits in the top-right corner. */
export const StrategicPartner: Story = {
  args: { badges: ['strategic-partner'] },
}

/** Every pill-shaped badge in the registry, stacked in the corner. */
export const AllPillBadges: Story = {
  args: { badges: badgeVariantList.filter((variant) => badgeShape(variant) === 'pill') },
}

/** No tagline and no link. */
export const Minimal: Story = {
  args: { tagline: undefined, href: undefined, name: 'Cobaltwing Airlines', typeLabel: 'Air' },
}

/** A directory row: the spotlight card first, then partners with and without badges. */
export const DirectoryRow: Story = {
  decorators: [
    () => (
      <div className="grid w-[56rem] grid-cols-3 gap-4">
        <PartnerSpotlightCard
          href="#"
          name="Vistamere Group"
          description="Turn your Vistamere and Jadeline bookings into an unforgettable reward."
          image={
            <Image
              src="/placeholders/partners/partner-of-the-month.jpg"
              alt="Palm trees silhouetted against a sunset over the sea"
              width={960}
              height={720}
              className="object-cover"
            />
          }
          badge={{ variant: 'partner-of-the-month', eyebrow: 'Cruise' }}
        />
        <PartnerCard
          href="#"
          name="Riverwyn Waterways"
          typeLabel="Cruise"
          tagline="Slow rivers, long views."
          badges={['strategic-partner']}
          logo={<PlaceholderLogo name="Riverwyn Waterways" />}
        />
        <PartnerCard
          href="#"
          name="Quillmere Bayfront Hotel"
          typeLabel="Hotel/Resort"
          tagline="Coastal stays, done properly."
          logo={<PlaceholderLogo name="Quillmere Bayfront Hotel" />}
        />
      </div>
    ),
  ],
}
