import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Globe, Hash, Mail, MapPin, Phone, UserRound, Users } from 'lucide-react'
import { expect, waitFor, within } from 'storybook/test'

import { ContactLink } from './contact-link'
import { DescriptionList } from './description-list'
import { ProfileLayout } from './profile-layout'
import { SectionCard } from './section-card'

/**
 * The body beneath `ProfileHero` on every profile page: the contact cards at the top of the right
 * column, the first card at the top of the left one, and every card after that in whichever column
 * is shorter, so neither column is left with an empty space.
 */
const meta = {
  title: 'Layout/ProfileLayout',
  component: ProfileLayout,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `The body below \`ProfileHero\` on every profile page, so contact details sit in the same place on each. From \`lg\` up there are two columns: the \`aside\` cards start the right column and the first child starts the left; every card after that goes into whichever column is shorter.

**Use it for** \`/profile\`, \`/agency\`, \`/partner-profile\` and \`/partners/<slug>\`. Put every contact card in \`aside\` and the other cards in order as children.

**Don't use it for** a general grid of cards; use \`CardGrid\`. Never place a card in a column yourself.

**Accessibility** The rail is last in the document, so on a phone and for a screen reader the main cards come first, then the contact cards. It adds no landmark of its own; \`SectionCard\` children are labelled sections.`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    children: (
      <>
        <SectionCard title="Profile Details">
          <p className="max-w-card-measure text-copy-16">
            Small-ship cruising and bespoke river journeys curated for North American travellers.
          </p>
        </SectionCard>
        <SectionCard title="Admin">
          <DescriptionList
            items={[
              { label: 'Employees', icon: Users, value: '4' },
              { label: 'Total users', icon: Users, value: '6' },
            ]}
          />
        </SectionCard>
      </>
    ),
    aside: (
      <>
        <SectionCard title="Main Contact">
          <DescriptionList
            columns={1}
            items={[
              { label: 'Name', icon: UserRound, value: 'Jordan Example' },
              {
                label: 'Phone',
                icon: Phone,
                value: <ContactLink type="phone" value="(555) 010-2041" />,
              },
              {
                label: 'Email',
                icon: Mail,
                value: <ContactLink type="email" value="jordan@harbourline.example.com" />,
              },
            ]}
          />
        </SectionCard>
        <SectionCard title="Contact Information">
          <DescriptionList
            columns={1}
            items={[
              {
                label: 'Address',
                icon: MapPin,
                value: '1 Harbour Road, Halifax, Nova Scotia B3J 0A1, Canada',
              },
              {
                label: 'Phone',
                icon: Phone,
                value: <ContactLink type="phone" value="(555) 010-2040" />,
              },
              {
                label: 'Website',
                icon: Globe,
                value: <ContactLink type="url" value="https://harbourline.example.com" />,
              },
            ]}
          />
        </SectionCard>
      </>
    ),
  },
} satisfies Meta<typeof ProfileLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('heading', { level: 2, name: 'Profile Details' })).toBeVisible()
    expect(canvas.getByRole('heading', { level: 2, name: 'Main Contact' })).toBeVisible()
    expect(canvas.getByRole('heading', { level: 2, name: 'Contact Information' })).toBeVisible()
    expect(canvasElement.querySelector('[data-slot="profile-main-item"]')).not.toBeNull()
    expect(canvasElement.querySelector('[data-slot="profile-aside"]')).not.toBeNull()
  },
}

const longMain = (
  <>
    <SectionCard title="Your Profile Progress">
      <p className="max-w-card-measure text-copy-16">
        Thirteen more steps until your profile is fully verified. Add a profile picture, tell us
        about yourself, add a banner and set your business hours.
      </p>
      <p className="max-w-card-measure text-copy-16">
        Each step adds to your score, and a complete profile shows members and clients that your
        details are current.
      </p>
      <p className="max-w-card-measure text-copy-16">
        Start with the steps that matter most to the clients you serve.
      </p>
    </SectionCard>
    <SectionCard title="Profile Details">
      <DescriptionList
        items={[
          { label: 'Account number', icon: Hash, value: '39031' },
          { label: 'Years in the industry', icon: Users, value: '12 years' },
        ]}
      />
    </SectionCard>
    <SectionCard title="Specialities">
      <p className="text-muted-foreground text-copy-16">Into whichever column is shorter.</p>
    </SectionCard>
  </>
)

const shortRail = (
  <SectionCard title="Contact">
    <DescriptionList
      columns={1}
      items={[
        {
          label: 'Email',
          icon: Mail,
          value: <ContactLink type="email" value="hello@example.com" />,
        },
      ]}
    />
  </SectionCard>
)

const boxOf = (canvasElement: HTMLElement, name: string) =>
  within(canvasElement)
    .getByRole('heading', { level: 2, name })
    .closest('[data-slot="profile-main-item"], [data-slot="profile-aside"]')!
    .getBoundingClientRect()

/**
 * No empty column: the contact cards start the right column and the first card the left one,
 * and every card after that goes into whichever column is shorter. Here the contact card is
 * short, so Profile Details sits right under it, and its rows stack in the narrow column.
 */
export const FillsTheShorterColumn: Story = {
  args: { children: longMain, aside: shortRail },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const contact = boxOf(canvasElement, 'Contact')
      const details = boxOf(canvasElement, 'Profile Details')
      expect(details.left).toBe(contact.left)
      expect(details.top).toBeGreaterThan(contact.bottom)
      expect(details.top - contact.bottom).toBeLessThan(24)
    })
    const progress = boxOf(canvasElement, 'Your Profile Progress')
    const contact = boxOf(canvasElement, 'Contact')
    expect(progress.top).toBe(contact.top)
    expect(progress.right).toBeLessThan(contact.left)

    // In the narrow column the two rows stack.
    const terms = canvasElement.querySelectorAll('dt')
    const [account, years] = Array.from(terms).filter((term) =>
      ['Account number', 'Years in the industry'].includes(term.textContent ?? ''),
    )
    expect(years!.getBoundingClientRect().top).toBeGreaterThan(account!.getBoundingClientRect().top)
  },
}

/** On a phone: one column, the main cards first and the contact cards after them. */
export const OnAPhone: Story = {
  args: { children: longMain, aside: shortRail },
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const media = canvas.getByRole('heading', { level: 2, name: 'Specialities' })
    const contact = canvas.getByRole('heading', { level: 2, name: 'Contact' })
    await waitFor(() =>
      expect(contact.getBoundingClientRect().top).toBeGreaterThan(
        media.getBoundingClientRect().bottom,
      ),
    )
  },
}

/** When `aside` has no cards to show, the main column takes the full width with no empty rail. */
export const WithoutAside: Story = {
  args: {
    aside: undefined,
  },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('[data-slot="profile-aside"]')).toBeNull()
  },
}
