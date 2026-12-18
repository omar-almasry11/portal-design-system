import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Image from 'next/image'

import { PartnerSpotlightCard } from './partner-card'

/** The directory's Partner of the Month. It sits beside `PartnerCard`s in a row (see PartnerCard › Directory Row). */
const meta = {
  title: 'Features/Partners/PartnerSpotlightCard',
  component: PartnerSpotlightCard,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `A highlighted partner, the directory's Partner of the Month: a full-bleed photo, the name and a description of up to three lines over a gradient at the top, and the designation stamp in the bottom-right corner. With \`href\` the whole card is one link.

**Use it for** the spotlight slot in the partner directory, where it sits beside \`PartnerCard\`s in the same row.

**Don't use it for** an ordinary partner in the listing; use \`PartnerCard\`.

**Accessibility** The name is an \`h3\`. A scrim darkens the top of the photo behind the name and description, which use the scrim foreground colour. The photo's \`alt\` comes from the image you pass. A linked card is one link around the whole card and one tab stop.`,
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
    href: '#',
    name: 'Vistamere Group',
    description: 'Turn your Vistamere and Jadeline bookings into an unforgettable reward.',
    image: (
      <Image
        src="/placeholders/partners/partner-of-the-month.jpg"
        alt="Palm trees silhouetted against a sunset over the sea"
        width={960}
        height={720}
        className="object-cover"
      />
    ),
    badge: { variant: 'partner-of-the-month', eyebrow: 'Cruise' },
  },
} satisfies Meta<typeof PartnerSpotlightCard>

export default meta
type Story = StoryObj<typeof meta>

/** Photo, name over a gradient, stamp in the corner. */
export const Default: Story = {}

/** Without a description: the name alone over the photo. */
export const NameOnly: Story = { args: { description: undefined } }
