import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Card, CardContent, CardHeader } from './card'
import { GuideGrid, GuideGridCell } from './guide-grid'

const items = [
  ['01', 'Plan', 'Find the right support for the work ahead.'],
  ['02', 'Build', 'Bring partners and resources together.'],
  ['03', 'Grow', 'Turn shared knowledge into member value.'],
  ['04', 'Connect', 'Keep important conversations moving.'],
  ['05', 'Learn', 'Explore guidance when you need it.'],
  ['06', 'Measure', 'See how your work is progressing.'],
] as const

const meta = {
  title: 'Layout/GuideGrid',
  component: GuideGrid,
  subcomponents: { GuideGridCell },
  args: { columns: { base: 1, md: 2, lg: 3 } },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `An editorial grid whose cells are divided by thin guide lines instead of gaps,. \`columns\` is a fixed number from 1 to 4, or one number per breakpoint. A \`GuideGridCell\` can span columns and rows, and \`solid\` gives it a raised fill.

**Use it for** a short set of related points shown as one ruled block, such as numbered steps. \`guides\` draws both axes, rows only or columns only.

**Don't use it for** ordinary gapped cards; use \`CardGrid\` or \`MasonryGrid\` instead.

**Accessibility** The lines are decorative borders, and cells stay in DOM order at every width. It renders \`div\`s; pass \`asChild\` to make the grid a \`ul\` or \`nav\` and a cell an \`li\`, \`article\` or link. A cell that is a link needs its own visible focus ring.`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof GuideGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Responsive: Story = {
  render: ({ columns }) => (
    <div className="max-w-wide mx-auto">
      <GuideGrid columns={columns} asChild>
        <ul>
          {items.map(([number, title, description]) => (
            <GuideGridCell key={number} asChild>
              <li>
                <p className="text-label-12-mono text-foreground-secondary">{number}</p>
                <h3 className="text-heading-24 text-foreground mt-5">{title}</h3>
                <p className="text-copy-14 text-foreground-secondary mt-2">{description}</p>
              </li>
            </GuideGridCell>
          ))}
        </ul>
      </GuideGrid>
    </div>
  ),
}

export const FixedColumns: Story = {
  args: { columns: 2 },
  render: ({ columns }) => (
    <div className="max-w-content mx-auto">
      <GuideGrid columns={columns}>
        {items.slice(0, 4).map(([number, title]) => (
          <GuideGridCell key={number} className="text-label-14">
            {number} · {title}
          </GuideGridCell>
        ))}
      </GuideGrid>
    </div>
  ),
}

export const SpanningAndSolid: Story = {
  parameters: { controls: { disable: true } },
  render: ({ columns }) => (
    <div className="max-w-wide mx-auto">
      <GuideGrid columns={columns}>
        <GuideGridCell
          columnSpan={{ base: 1, md: 2, lg: 2 }}
          rowSpan={{ base: 1, md: 1, lg: 2 }}
          solid
          className="flex min-h-56 flex-col justify-between"
        >
          <p className="text-label-12 text-foreground-secondary">FEATURED RESOURCE</p>
          <div>
            <h3 className="text-heading-32 text-foreground">A stronger starting point</h3>
            <p className="text-copy-16 text-foreground-secondary max-w-reading mt-3">
              A filled cell creates emphasis while its column and row spans preserve the grid
              structure.
            </p>
          </div>
        </GuideGridCell>
        <GuideGridCell>
          <h3 className="text-heading-20 text-foreground">Guidance</h3>
          <p className="text-copy-14 mt-2">A compact supporting topic.</p>
        </GuideGridCell>
        <GuideGridCell>
          <h3 className="text-heading-20 text-foreground">Tools</h3>
          <p className="text-copy-14 mt-2">A second topic in reading order.</p>
        </GuideGridCell>
      </GuideGrid>
    </div>
  ),
}

export const CardCells: Story = {
  render: ({ columns }) => (
    <div className="max-w-wide mx-auto">
      <GuideGrid columns={columns}>
        {items.slice(0, 6).map(([number, title, description], index) => (
          <GuideGridCell key={number} solid={index === 0} className="p-0">
            <Card
              className={
                index === 0
                  ? 'h-full rounded-none border-0'
                  : 'bg-surface-subtle h-full rounded-none border-0'
              }
            >
              <CardHeader>
                <p className="text-label-12-mono text-foreground-secondary">{number}</p>
                <h3 className="text-heading-20 text-foreground mt-3">{title}</h3>
              </CardHeader>
              <CardContent className="text-copy-14 text-foreground-secondary">
                {description}
              </CardContent>
            </Card>
          </GuideGridCell>
        ))}
      </GuideGrid>
    </div>
  ),
}

export const GuideAxes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="max-w-wide gap-grid mx-auto grid md:grid-cols-2">
      <div>
        <h3 className="text-heading-20 text-foreground mb-3">Row guides</h3>
        <GuideGrid columns={1} guides="rows">
          {items.slice(0, 3).map(([number, title]) => (
            <GuideGridCell key={number} className="text-label-14">
              {number} · {title}
            </GuideGridCell>
          ))}
        </GuideGrid>
      </div>
      <div>
        <h3 className="text-heading-20 text-foreground mb-3">Column guides</h3>
        <GuideGrid columns={3} guides="columns">
          {items.slice(0, 3).map(([number, title]) => (
            <GuideGridCell key={number} className="text-label-14">
              {number} · {title}
            </GuideGridCell>
          ))}
        </GuideGrid>
      </div>
    </div>
  ),
}

export const FocusableCells: Story = {
  render: ({ columns }) => (
    <div className="max-w-content mx-auto">
      <GuideGrid columns={columns} asChild>
        <nav aria-label="Example resources">
          {items.slice(0, 3).map(([number, title]) => (
            <GuideGridCell key={number} asChild solid className="p-0">
              <a
                href="#grid-guidance"
                className="focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:ring-inset"
              >
                <span className="p-card block">
                  <span className="text-label-12-mono text-foreground-secondary block">
                    {number}
                  </span>
                  <span className="text-label-16 mt-3 block">{title}</span>
                  <span className="text-copy-14 text-foreground-secondary mt-2 block">
                    Read the usage guidance
                  </span>
                </span>
              </a>
            </GuideGridCell>
          ))}
        </nav>
      </GuideGrid>
      <p id="grid-guidance" className="text-copy-14 text-foreground-secondary mt-5">
        Each link receives its own visible keyboard focus ring. The guide lines are decorative.
      </p>
    </div>
  ),
}

export const DarkSurface: Story = {
  render: ({ columns }) => (
    <div className="dark bg-surface-canvas text-foreground p-card rounded-lg">
      <GuideGrid columns={columns}>
        {items.slice(0, 3).map(([number, title, description]) => (
          <GuideGridCell key={number}>
            <p className="text-label-12-mono text-foreground-secondary">{number}</p>
            <h3 className="text-heading-20 text-foreground mt-3">{title}</h3>
            <p className="text-copy-14 text-foreground-secondary mt-2">{description}</p>
          </GuideGridCell>
        ))}
      </GuideGrid>
    </div>
  ),
}
