import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { TokenReferencePage } from '@/components/foundations/token-page'
import { TokenTable, typeRows } from '@/components/foundations/token-tables'
import { themeNames } from '@/components/foundations/token-source'

import { expectTokensDescribed } from './token-checks'

/*
 * Tokens/Typography — every type role with its full recipe. Foundations › Typography shows the
 * roles in use.
 */

const GROUPS = [
  {
    title: 'Headings',
    prefix: 'heading',
    description: 'Fraunces, weight 400. The number in the name is the size in pixels.',
  },
  {
    title: 'Copy',
    prefix: 'copy',
    description: 'Inter, weight 400, for anything read as a sentence.',
  },
  {
    title: 'Labels',
    prefix: 'label',
    description: 'Inter, weight 500 or 600, for the names of things: fields, columns, navigation.',
  },
  {
    title: 'Buttons',
    prefix: 'button',
    description: 'Inter, weight 600, for the text of an action.',
  },
]

function TypographyReference() {
  const rows = typeRows()
  return (
    <TokenReferencePage
      title="Type roles"
      description="A type role is one class that sets the family, size, line height, tracking and weight together. Pick the role that fits the text's purpose, and add nothing on top of it."
      sections={GROUPS.map((group) => ({
        title: group.title,
        description: group.description,
        table: (
          <TokenTable
            caption={group.title}
            rows={rows.filter((row) => row.token.startsWith(group.prefix))}
            hide={['cssVar']}
          />
        ),
      }))}
    />
  )
}

const meta = {
  title: 'Tokens/Typography',
  component: TypographyReference,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TypographyReference>

export default meta
type Story = StoryObj<typeof meta>

export const Roles: Story = {
  play: async ({ canvasElement }) =>
    expectTokensDescribed(
      canvasElement,
      themeNames('text').filter((name) => !name.includes('--')),
    ),
}
