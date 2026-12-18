import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Image from 'next/image'
import type { ReactNode } from 'react'
import {
  CalendarDays,
  Clock,
  Globe,
  Hash,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Users,
} from 'lucide-react'
import { expect } from 'storybook/test'

import { ContactLink } from '@/components/portal/contact-link'
import { DescriptionList } from '@/components/portal/description-list'
import { PageShell } from '@/components/portal/page-shell'
import { ProfileHero, type ProfileSocialLink } from '@/components/portal/profile-hero'
import { ProfileLayout } from '@/components/portal/profile-layout'
import { SectionCard } from '@/components/portal/section-card'
import { TagList } from '@/components/portal/tag-list'
import { Button } from '@/components/ui/button'

type Agency = {
  name: string
  initials: string
  level?: string
  tagline?: string
  badges?: string[]
  banner?: boolean
  socialLinks?: ProfileSocialLink[]
  about?: string
  specialities?: string[]
  destinations?: string[]
  email: string
  phone?: string
  website?: string
  mainContact?: { name: string; title: string; phone: string; email: string }
  address?: string[]
  hours?: { label: string; value: string }[]
  admin?: { accountNumber: string; memberSince: string; advisors: string }
}

const FULL_AGENCY: Agency = {
  name: 'Fernhaven & Pike Travel',
  initials: 'FP',
  level: 'Member agency',
  tagline: 'Tailor-made journeys for curious travellers, planned by advisors who have been there.',
  badges: ['Member since 2014', 'Luxury', 'Cruise'],
  banner: true,
  socialLinks: [
    { label: 'Instagram', href: '#', platform: 'instagram' },
    { label: 'LinkedIn', href: '#', platform: 'linkedin' },
  ],
  about:
    'We are a team of twelve advisors in Halifax who plan river cruises, safaris and slow journeys through Europe. Every itinerary starts with a conversation, and most of our clients come back year after year.',
  specialities: ['River cruising', 'Safari', 'Honeymoons', 'Multi-generational travel'],
  destinations: ['Italy', 'Kenya', 'Portugal', 'Canada'],
  email: 'hello@fernhavenpike.example.com',
  phone: '(555) 010-2260',
  website: 'https://fernhavenpike.example.com',
  mainContact: {
    name: 'Anaya Verma',
    title: 'Agency owner',
    phone: '(555) 010-2261',
    email: 'anaya@fernhavenpike.example.com',
  },
  address: ['48 Lantern Quay, Suite 3', 'Halifax, Nova Scotia B3J 0A1', 'Canada'],
  hours: [
    { label: 'Monday to Friday', value: '9:00 am to 5:30 pm' },
    { label: 'Saturday', value: 'By appointment' },
    { label: 'Sunday', value: 'Closed' },
  ],
  admin: { accountNumber: '104-2260', memberSince: 'March 2014', advisors: '12' },
}

const SPARSE_AGENCY: Agency = {
  name: 'Kestrelby Travel Co.',
  initials: 'KT',
  level: 'Member agency',
  email: 'info@kestrelbytravel.example.com',
}

/** An agency's record page: the hero, then the two columns straight under it. */
function AgencyRecord({ agency, actions }: { agency: Agency; actions?: ReactNode }) {
  const hasDetails = agency.about || agency.specialities || agency.destinations

  return (
    <PageShell className="space-y-grid">
      <ProfileHero
        name={agency.name}
        category={agency.level}
        tagline={agency.tagline}
        badges={agency.badges}
        socialLinks={agency.socialLinks}
        actions={actions}
        logo={
          <span aria-hidden className="text-heading-48">
            {agency.initials}
          </span>
        }
        banner={
          agency.banner ? (
            <Image
              src="/illustrations/profile-default-banner.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
          ) : undefined
        }
      />
      <ProfileLayout
        aside={
          <>
            <SectionCard title="Contact Information">
              <DescriptionList
                columns={1}
                items={[
                  {
                    label: 'Email',
                    icon: Mail,
                    value: <ContactLink type="email" value={agency.email} />,
                  },
                  ...(agency.phone
                    ? [
                        {
                          label: 'Phone',
                          icon: Phone,
                          value: <ContactLink type="phone" value={agency.phone} />,
                        },
                      ]
                    : []),
                  ...(agency.website
                    ? [
                        {
                          label: 'Website',
                          icon: Globe,
                          value: <ContactLink type="url" value={agency.website} />,
                        },
                      ]
                    : []),
                ]}
              />
            </SectionCard>
            {agency.mainContact && (
              <SectionCard title="Main Contact">
                <DescriptionList
                  columns={1}
                  items={[
                    {
                      label: agency.mainContact.title,
                      icon: UserRound,
                      value: agency.mainContact.name,
                    },
                    {
                      label: 'Phone',
                      icon: Phone,
                      value: <ContactLink type="phone" value={agency.mainContact.phone} />,
                    },
                    {
                      label: 'Email',
                      icon: Mail,
                      value: <ContactLink type="email" value={agency.mainContact.email} />,
                    },
                  ]}
                />
              </SectionCard>
            )}
            {agency.address && (
              <SectionCard title="Address">
                <DescriptionList
                  columns={1}
                  items={[
                    {
                      label: 'Office',
                      icon: MapPin,
                      value: agency.address.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      )),
                    },
                  ]}
                />
              </SectionCard>
            )}
            {agency.hours && (
              <SectionCard title="Business Hours">
                <DescriptionList
                  columns={1}
                  items={agency.hours.map((row) => ({ ...row, icon: Clock }))}
                />
              </SectionCard>
            )}
          </>
        }
      >
        {hasDetails && (
          <SectionCard title="Profile Details">
            <div className="space-y-6">
              {agency.about && <p className="max-w-card-measure text-copy-16">{agency.about}</p>}
              {agency.specialities && <TagList label="Specialities" values={agency.specialities} />}
              {agency.destinations && (
                <TagList label="Destinations" values={agency.destinations} flags />
              )}
            </div>
          </SectionCard>
        )}
        {agency.admin && (
          <SectionCard title="Membership">
            <DescriptionList
              items={[
                { label: 'Account number', icon: Hash, value: agency.admin.accountNumber },
                { label: 'Member since', icon: CalendarDays, value: agency.admin.memberSince },
                { label: 'Advisors', icon: Users, value: agency.admin.advisors },
              ]}
            />
          </SectionCard>
        )}
      </ProfileLayout>
    </PageShell>
  )
}

const meta = {
  title: 'Patterns/Record page',
  component: AgencyRecord,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The layout of every page that shows one record: a portal user, an agency or a partner. The identity card comes first, then two columns of titled cards. Shown here as an agency's page.

**Built from** \`PageShell\`, \`ProfileHero\`, \`ProfileLayout\`, \`SectionCard\`, \`DescriptionList\`, \`ContactLink\`, \`TagList\`, \`Button\`

**Rules**

- Contact cards (contact details, main contact, address, business hours) always go in \`aside\`, the right column; never in the left.
- The two columns start right under the hero; nothing full-width goes between them.
- Pass the other cards in order and never place one in a column: \`ProfileLayout\` puts each into whichever column is shorter.
- A card can land in the narrow column, so it must read well at both widths.
- Empty sections are left out, and the view uses the same section titles as its edit form.
`,
      },
    },
  },
  args: {
    agency: FULL_AGENCY,
    actions: <Button variant="secondary">Edit agency</Button>,
  },
} satisfies Meta<typeof AgencyRecord>

export default meta
type Story = StoryObj<typeof meta>

/** A complete record: four contact cards in the right column, the other cards packed beside them. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Fernhaven & Pike Travel' })).toBeVisible()
    for (const title of ['Contact Information', 'Main Contact', 'Address', 'Business Hours']) {
      await expect(canvas.getByRole('region', { name: title })).toBeVisible()
    }
    await expect(canvas.getByRole('region', { name: 'Profile Details' })).toBeVisible()
  },
}

/**
 * A record with little filled in: a name and one email address. Sections with nothing in them are
 * left out, so the page is the hero and one contact card, with no empty cards or columns.
 */
export const SparseRecord: Story = {
  name: 'Sparse record',
  args: { agency: SPARSE_AGENCY, actions: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Kestrelby Travel Co.' })).toBeVisible()
    await expect(canvas.getByRole('region', { name: 'Contact Information' })).toBeVisible()
    await expect(canvas.queryByRole('region', { name: 'Profile Details' })).toBeNull()
  },
}
