import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Mail, Phone } from 'lucide-react'
import { expect, within } from 'storybook/test'

import { Input } from '@/components/ui/input'
import { Tag } from '@/components/ui/tag'
import { DescriptionList } from './description-list'
import { SectionCard, sectionHeadingId } from './section-card'

/**
 * The one titled section card, on edit forms and view pages alike: `EntityForm` draws every
 * form section with it, and the profile, agency and partner pages draw their sections with it,
 * so a record's view and its edit form match section for section.
 */
const meta = {
  title: 'Container/SectionCard',
  component: SectionCard,
  parameters: {
    docs: {
      description: {
        component: `A titled section of a page: the one card every edit form, profile and detail page groups its
content in. \`EntityForm\`, \`/profile\`, \`/agency\` and \`/partner-profile\` all draw their sections
with it, so a record's view and its edit form match section for section.

**Use it for** each section of a view or edit page. \`aside\` sits at the right of the title, and
\`error\` marks a section whose fields need attention.

**Don't use it for** a card in a grid or rail (use \`Card\` or \`ContentCard\`).

**Accessibility** It renders a \`<section>\` labelled by its \`h2\` title, so each section is a
landmark. The error state adds a note with an icon under the title as well as the red border, so
it never rests on colour alone.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    id: 'contact',
    title: 'Contact',
    description: 'How members and clients reach you',
    children: (
      <DescriptionList
        items={[
          { label: 'Phone', icon: Phone, value: '(555) 010-2040' },
          { label: 'Email', icon: Mail, value: 'info@example.com' },
        ]}
      />
    ),
  },
} satisfies Meta<typeof SectionCard>

export default meta
type Story = StoryObj<typeof meta>

/** On a view page: the section's values, under the same title as its edit form section. */
export const Default: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('heading', { level: 2, name: 'Contact' })).toBeVisible()
    expect(canvas.getByText('How members and clients reach you')).toBeVisible()
  },
}

/** In an edit form: the same card around the section's fields. */
export const InAForm: Story = {
  args: {
    id: 'profile_details',
    title: 'Profile details',
    description: 'Your name, title, photo and a few words about you',
    children: <Input aria-label="Title" placeholder="Title at your agency" />,
  },
}

/**
 * A card with fields that need attention after a failed save: outlined in red, with the count
 * under its title (`EntityForm` sets `error`).
 */
export const WithErrors: Story = {
  args: {
    id: 'profile_details',
    title: 'Profile details',
    description: 'Your name, title, photo and a few words about you',
    error: '2 fields need attention',
    children: <Input aria-label="Title" aria-invalid placeholder="Title at your agency" />,
  },
  play: ({ canvasElement }) => {
    expect(within(canvasElement).getByText('2 fields need attention')).toBeVisible()
  },
}

/** The description is optional. */
export const WithoutDescription: Story = {
  args: { description: undefined },
  play: ({ canvasElement }) => {
    expect(within(canvasElement).queryByText('How members and clients reach you')).toBeNull()
  },
}

/** A labelled landmark: screen readers announce the section, and the form's rail links to `id`. */
export const IsLabelledRegion: Story = {
  play: ({ canvasElement }) => {
    const section = canvasElement.querySelector('section')
    expect(section?.id).toBe('contact')
    expect(section?.getAttribute('aria-labelledby')).toBe(sectionHeadingId('contact'))
    expect(canvasElement.querySelector(`#${sectionHeadingId('contact')}`)?.textContent).toBe(
      'Contact',
    )
  },
}

/** `aside`: a note about the whole section at the right of its title. */
export const WithAside: Story = {
  args: {
    title: 'Profitability targets',
    description: 'Top recommendations to maximize earning.',
    aside: (
      <Tag variant="outline" className="mb-0">
        Updated quarterly
      </Tag>
    ),
    children: <p>Targets go here.</p>,
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('heading', { level: 2, name: 'Profitability targets' })).toBeVisible()
    expect(canvas.getByText('Updated quarterly')).toBeVisible()
  },
}
