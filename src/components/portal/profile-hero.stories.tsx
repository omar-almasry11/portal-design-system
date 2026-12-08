import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { MorphButtonIcon } from '@/components/ui/morph-button-icon'
import { Pencil, UserPen } from '@/lib/icons/lucide-icon-data'
import { Badge } from './badge'
import { ProfileHero } from './profile-hero'

const editAction = (
  <Button variant="secondary">
    <MorphButtonIcon icon={Pencil} activeIcon={UserPen} size={20} className="size-5" />
    Edit profile
  </Button>
)

/**
 * The identity card at the top of every profile page: partner, agency and portal user. One
 * component, so a change here changes all of them.
 */
const meta = {
  title: 'Content/ProfileHero',
  component: ProfileHero,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The identity card at the top of every profile page: a partner's (\`/partner-profile\`), an agency's (\`/agency\`) and a portal user's (\`/profile\`). It holds the banner, the logo or photo overlapping it, the name, tags, social links and actions.

**Use it for** the top of a profile page. Pass \`banner\` and \`logo\` as elements, because the images come from different hosts per record type. \`imageShape="round"\` frames a person's photo. Pass \`verifiedLabel\` only when \`mp-core\` says the profile is complete.

**Don't use it for** a record in a list: use a card such as \`PartnerCard\`.

**Accessibility** The name is an \`h2\`. Each social link is named by its \`label\` and opens in a new tab. The verified mark carries \`verifiedLabel\` as hidden text. Give the \`banner\` and \`logo\` images their own \`alt\`.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    name: 'Northstar Air',
    tagline: 'Connecting advisors and travellers across North America.',
    category: 'Air',
    badges: ['Preferred Partner', 'North America'],
    logo: <span className="text-secondary-foreground text-heading-32">NA</span>,
    socialLinks: [
      { label: 'Facebook', href: '#', platform: 'facebook' },
      { label: 'X', href: '#', platform: 'x' },
      { label: 'Instagram', href: '#', platform: 'instagram' },
      { label: 'LinkedIn', href: '#', platform: 'linkedin' },
    ],
    actions: editAction,
  },
} satisfies Meta<typeof ProfileHero>

export default meta
type Story = StoryObj<typeof meta>

/** A partner: the category tag, a logo in the square frame, designations as outline tags. */
export const Default: Story = {}

/** A published Partner of the Month entry names this partner: the stamp sits on the banner. */
export const PartnerOfTheMonth: Story = {
  args: {
    stamp: <Badge variant="partner-of-the-month" eyebrow="Cruise" />,
  },
}

/**
 * A portal user: the photo in the round frame, the company as the tag, the title under the
 * name, and the verified badge once `mp-core` reports the profile complete.
 */
export const Person: Story = {
  args: {
    name: 'Jordan Rivera',
    category: 'Harbourfront Travel',
    tagline: 'Senior Travel Advisor',
    badges: ['Member since March 2019'],
    imageShape: 'round',
    logo: (
      <span aria-hidden className="text-heading-48">
        JR
      </span>
    ),
    verifiedLabel: 'Verified profile',
    socialLinks: [{ label: 'LinkedIn', href: '#', platform: 'linkedin' }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('Jordan Rivera')
    await expect(canvas.getByText('Verified profile')).toBeInTheDocument()
  },
}
