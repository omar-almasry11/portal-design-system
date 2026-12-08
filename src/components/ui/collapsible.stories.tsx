import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { MorphExpandIconFromTrigger } from '@/components/ui/morph-expand-icon'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible'

const meta = {
  title: 'Container/Collapsible',
  component: Collapsible,
  subcomponents: { CollapsibleTrigger, CollapsibleContent },
  parameters: {
    docs: {
      description: {
        component: `One area that shows and hides under a trigger you supply, built on the Radix Collapsible.
\`CollapsibleTrigger\` is unstyled and \`CollapsibleContent\` animates open and closed.

**Use it for** a single expandable area: the groups in the sidebar menu (\`PortalSidebar\`), and the
expandable sections on the Fastrack and Getting Started pages.

**Don't use it for** a list of titled panels (use \`Accordion\`, which adds the heading, the chevron
and arrow-key movement), or for content that opens over the page (use \`Dialog\`).

**Accessibility** Radix renders the trigger as a \`<button>\` with \`aria-expanded\` and a link to the
content; Enter and Space open and close it. The trigger has no focus style or icon of its own: add
a visible focus ring, and \`MorphExpandIconFromTrigger\` if it should show a chevron.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Collapsible>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Collapsible className="w-64">
      <CollapsibleTrigger className="text-copy-14 flex w-full items-center justify-between rounded-md border px-3 py-2 font-medium">
        Partner Programs
        <MorphExpandIconFromTrigger triggerSlot="collapsible-trigger" />
      </CollapsibleTrigger>
      <CollapsibleContent className="text-copy-14 mt-1 flex flex-col gap-1 pl-3">
        <span className="py-1">Air</span>
        <span className="py-1">Cruise</span>
        <span className="py-1">Hotel</span>
      </CollapsibleContent>
    </Collapsible>
  ),
}
