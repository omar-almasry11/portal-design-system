import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { TokenReferencePage } from '@/components/foundations/token-page'
import { TokenTable, measureRows, spacingRows } from '@/components/foundations/token-tables'
import { themeNames } from '@/components/foundations/token-source'

import { expectTokensDescribed } from './token-checks'

/*
 * Tokens/Spacing — the named spaces and measures. Foundations › Spacing & layout shows them on a
 * page.
 */

const isLogo = (name: string) => name.startsWith('logo-')
const isPage = (name: string) => name.startsWith('page-')

function SpacingReference() {
  const rows = spacingRows()
  return (
    <TokenReferencePage
      title="Spacing and measure"
      description="Spaces that repeat across pages have a name, so every card, grid and page edge agrees. Small one-off gaps inside a component use Tailwind's own numeric scale."
      sections={[
        {
          title: 'Component spacing',
          description: 'Inside and between cards.',
          table: (
            <TokenTable
              caption="Component spacing"
              rows={rows.filter((row) => !isLogo(row.token) && !isPage(row.token))}
              hide={['cssVar']}
            />
          ),
        },
        {
          title: 'Page spacing',
          description: 'The edges of a page. Each is fluid between a minimum and a maximum.',
          table: (
            <TokenTable
              caption="Page spacing"
              rows={rows.filter((row) => isPage(row.token))}
              hide={['cssVar']}
            />
          ),
        },
        {
          title: 'Measure',
          description: 'The widest a block of content may grow.',
          table: <TokenTable caption="Measure" rows={measureRows()} hide={['cssVar']} />,
        },
        {
          title: 'Logo sizes',
          description: 'The sizes the product marks are drawn at.',
          table: (
            <TokenTable
              caption="Logo sizes"
              rows={rows.filter((row) => isLogo(row.token))}
              hide={['cssVar']}
            />
          ),
        },
      ]}
    />
  )
}

const meta = {
  title: 'Tokens/Spacing',
  component: SpacingReference,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SpacingReference>

export default meta
type Story = StoryObj<typeof meta>

export const Roles: Story = {
  play: async ({ canvasElement }) =>
    expectTokensDescribed(canvasElement, [...themeNames('spacing'), ...themeNames('container')]),
}
