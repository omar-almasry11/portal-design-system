import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { PageShell } from './page-shell'

const meta = {
  title: 'Layout/PageShell',
  component: PageShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `The shared route wrapper: page gutters, asymmetric block padding and a centred content width. \`measure\` picks the width: \`wide\` (the default, for directories and dashboards), \`content\` or \`reading\`.

**Use it for** the outer element of a page or a segment layout inside the portal's \`main\`, so every route has the same gutters and width.

**Don't use it for** the portal frame; that is \`PortalShell\`. Do not repeat \`px-page-inline\` or \`max-w-*\` classes on a page instead, and do not put one inside \`DetailView\`, which already wraps its content in one.

**Accessibility** It renders a \`div\` with no role, so it adds no landmark; \`PortalShell\` supplies \`main\`. Pass \`as\` to render a semantic element such as \`section\`.`,
      },
    },
  },
  args: {
    measure: 'wide',
    children: (
      <div className="bg-surface-raised border-border p-card rounded-lg border">
        <h1 className="mb-0">Partner Programs</h1>
        <p className="text-muted-foreground text-copy-14 mt-2">
          Browse the programs the network runs with its preferred partners.
        </p>
      </div>
    ),
  },
} satisfies Meta<typeof PageShell>

export default meta
type Story = StoryObj<typeof meta>

export const Wide: Story = {}

export const Content: Story = {
  args: { measure: 'content' },
}

export const Reading: Story = {
  args: { measure: 'reading' },
}
