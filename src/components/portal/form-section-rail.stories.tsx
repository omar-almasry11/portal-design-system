import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Building2, Contact, FileText, Share2 } from '@/lib/icons/lucide-icon-data'
import { expect, within } from 'storybook/test'

import { FormSectionRail, type RailSection } from './form-section-rail'

const sections: RailSection[] = [
  { id: 'profile_details', title: 'Profile Details', state: 'empty', icon: Building2 },
  { id: 'contact_information', title: 'Contact Information', state: 'filled', icon: Contact },
  { id: 'social_media', title: 'Social Media', state: 'empty', icon: Share2 },
  { id: 'commission_contract', title: 'Commission Contract', state: 'error', icon: FileText },
]

const meta = {
  title: 'Forms/FormSectionRail',
  component: FormSectionRail,
  parameters: {
    docs: {
      description: {
        component: `The list of a long form's sections, shown beside the form from the \`lg\` breakpoint up, which stays in view while the form scrolls. It replaces the old form's twelve stacked accordions: every section is visible at once and one click jumps to it. It holds no state; \`EntityForm\` passes \`activeId\` as the page scrolls.

**Use it for** in-page links to the sections of one form.

**Don't use it for** moving between routes (use \`RouteTabs\`). \`EntityForm\` already includes it.

**Accessibility** It is a navigation landmark named "Form sections". The link of the section in view has \`aria-current="location"\`. A section with errors shows an alert icon and adds "has errors" to the link's name, so the state is not carried by colour alone. Under \`prefers-reduced-motion\` the icons do not morph.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: { sections, activeId: 'contact_information' },
} satisfies Meta<typeof FormSectionRail>

export default meta
type Story = StoryObj<typeof meta>

/** Every section gets an in-page anchor. */
export const Default: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const links = canvas.getAllByRole('link')
    expect(links).toHaveLength(4)
    expect(links[0]).toHaveAttribute('href', '#profile_details')
    expect(links[3]).toHaveAttribute('href', '#commission_contract')
  },
}

/** Exactly one link is marked current, matching `activeId`. */
export const MarksActiveSection: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const link of canvas.getAllByRole('link')) {
      const shouldBeActive = link.textContent?.includes('Contact Information')
      // "location", not "page" — these are in-page anchors, not navigations.
      expect(link.getAttribute('aria-current')).toBe(shouldBeActive ? 'location' : null)
    }
  },
}

/** A section with errors is announced in text, not by colour alone. */
export const AnnouncesErrors: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const errorLink = canvas.getByRole('link', { name: /Commission Contract/ })
    expect(errorLink).toHaveAccessibleName(/has errors/i)
  },
}

/** It is a labelled navigation landmark. */
export const IsNavigationLandmark: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('navigation', { name: 'Form sections' })).toBeVisible()
  },
}

/** With nothing active, no link claims to be current. */
export const NoActiveSection: Story = {
  args: { activeId: undefined },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const link of canvas.getAllByRole('link')) {
      expect(link.getAttribute('aria-current')).toBeNull()
    }
  },
}
