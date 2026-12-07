import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { FoundationPage } from '@/components/foundations/foundation-page'
import { CardGrid } from '@/components/portal/card-grid'
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { GuideGrid, GuideGridCell } from '@/components/ui/guide-grid'

const patterns = [
  {
    title: 'Local layout',
    use: 'A small arrangement that belongs to one component.',
    api: 'grid gap-grid md:grid-cols-2',
    rule: 'Write the responsive Tailwind grid where it is used.',
  },
  {
    title: 'Repeated cards',
    use: 'A collection of peer cards with space between them.',
    api: '<CardGrid columns={2|3|4}>',
    rule: 'Use the shared CardGrid; pass columns for density (default 3).',
  },
  {
    title: 'Bento cards',
    use: 'A curated card group with a featured, wide or full-width item.',
    api: '<BentoGrid> + <BentoGridItem>',
    rule: 'Cards declare their footprint; content determines row height.',
  },
  {
    title: 'Visible guides',
    use: 'An editorial or feature composition where the lines are part of the design.',
    api: '<GuideGrid> + <GuideGridCell>',
    rule: 'Use adjoining cells, optional spans and a semantic guide colour.',
  },
] as const

function GridFoundation() {
  return (
    <FoundationPage
      title="Grids"
      description="A grid is a content relationship, not a decoration. Choose the page measure first, then use the lightest pattern that communicates how items belong together."
    >
      <section className="max-w-wide mb-10" aria-labelledby="grid-patterns-heading">
        <h2 id="grid-patterns-heading" className="text-heading-24">
          Choose the pattern
        </h2>
        <div className="gap-grid mt-4 grid md:grid-cols-2 xl:grid-cols-4">
          {patterns.map((pattern) => (
            <article
              key={pattern.title}
              className="foundation-card foundation-border p-card rounded-lg border"
            >
              <h3 className="text-heading-20">{pattern.title}</h3>
              <p className="foundation-muted text-copy-14 mt-2">{pattern.use}</p>
              <code className="foundation-inset text-label-12 mt-5 block rounded px-2 py-1 font-mono">
                {pattern.api}
              </code>
              <p className="foundation-muted text-copy-14 mt-3">{pattern.rule}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-wide mb-10" aria-labelledby="card-grid-heading">
        <h2 id="card-grid-heading" className="text-heading-24">
          Gapped card grid
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-2 mb-4">
          Cards are independent surfaces. Their gap is <code className="font-mono">gap-grid</code>;
          columns grow from one on mobile to two at <code className="font-mono">sm</code> and three
          at <code className="font-mono">lg</code>. Keep DOM order equal to reading order.
        </p>
        <CardGrid>
          {['Member news', 'Resources', 'Upcoming events'].map((title) => (
            <article
              key={title}
              className="foundation-card foundation-border p-card rounded-lg border"
            >
              <h3 className="text-heading-20">{title}</h3>
              <p className="foundation-muted text-copy-14 mt-2">
                A peer card with its own boundary and breathing room.
              </p>
            </article>
          ))}
        </CardGrid>
      </section>

      <section className="max-w-wide mb-10" aria-labelledby="guide-grid-heading">
        <h2 id="guide-grid-heading" className="text-heading-24">
          Guide-led grid
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-2 mb-4">
          Use adjoining cells when the guide lines establish a shared structure. The example below
          uses the application’s actual light surface and{' '}
          <code className="font-mono">border-grid-guide</code> token.
        </p>
        <div className="foundation-border rounded-lg border p-2 sm:p-4">
          <GuideGrid columns={{ base: 1, md: 2, lg: 3 }} asChild>
            <ul>
              {['Discover', 'Connect', 'Act', 'Review', 'Share', 'Improve'].map((title, index) => (
                <GuideGridCell key={title} asChild solid={index === 0}>
                  <li>
                    <p className="text-label-12-mono text-foreground-secondary">
                      {String(index + 1).padStart(2, '0')}
                    </p>
                    <p className="text-heading-20 text-foreground mt-4">{title}</p>
                    <p className="text-copy-14 text-foreground-secondary mt-2">
                      Related content shares one visible system.
                    </p>
                  </li>
                </GuideGridCell>
              ))}
            </ul>
          </GuideGrid>
        </div>
        <p className="foundation-muted text-copy-14 mt-3">
          The lines are decorative; the list remains a list. For a prominent tile, use a{' '}
          <code className="font-mono">solid</code> cell or a responsive{' '}
          <code className="font-mono">columnSpan</code> / <code className="font-mono">rowSpan</code>
          . See the GuideGrid component stories for those variants.
        </p>
      </section>

      <section className="max-w-wide mb-10" aria-labelledby="guide-cards-heading">
        <h2 id="guide-cards-heading" className="text-heading-24">
          Cards within guides
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-2 mb-4">
          A guide cell can hold a real card. Remove the card’s own border and radius so the grid
          lines stay the shared boundary. The feature card spans two columns on larger screens;
          supporting cards remain in source order.
        </p>
        <div className="foundation-border rounded-lg border p-2 sm:p-4">
          <GuideGrid columns={{ base: 1, md: 2, lg: 3 }}>
            <GuideGridCell
              solid
              columnSpan={{ base: 1, md: 2, lg: 2 }}
              rowSpan={{ base: 1, md: 1, lg: 2 }}
              className="p-0"
            >
              <Card className="h-full justify-between rounded-none border-0">
                <CardHeader>
                  <p className="text-label-12 text-foreground-secondary">FEATURED CARD · 2 × 2</p>
                  <p className="text-heading-32 text-foreground mt-3">Member opportunities</p>
                  <p className="text-copy-16 text-foreground-secondary max-w-reading mt-3">
                    A larger card can carry a longer introduction while its neighbours stay compact
                    and easy to scan.
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="bg-brand-subtle text-brand p-card text-copy-14 rounded-lg">
                    Explore what is new across the network.
                  </p>
                </CardContent>
              </Card>
            </GuideGridCell>
            {[
              ['Resources', 'Quick access to current guidance.'],
              ['Events', 'Meet and learn with the community.'],
            ].map(([title, description]) => (
              <GuideGridCell key={title} className="p-0">
                <Card className="bg-surface-subtle h-full rounded-none border-0">
                  <CardHeader>
                    <p className="text-label-12 text-foreground-secondary">SUPPORTING CARD</p>
                    <p className="text-heading-20 text-foreground mt-3">{title}</p>
                  </CardHeader>
                  <CardContent className="text-copy-14 text-foreground-secondary">
                    {description}
                  </CardContent>
                </Card>
              </GuideGridCell>
            ))}
          </GuideGrid>
        </div>
      </section>

      <section className="max-w-wide mb-10" aria-labelledby="bento-grid-heading">
        <h2 id="bento-grid-heading" className="text-heading-24">
          Content-led bento cards
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-2 mb-4">
          Bento is for a curated group, not an arbitrary feed. The container supplies a one → two →
          four-column layout; each card chooses <code className="font-mono">standard</code>,{' '}
          <code className="font-mono">wide</code>, <code className="font-mono">feature</code> or{' '}
          <code className="font-mono">full</code>. Rows grow with their content; there is no fixed
          tile height or dense auto-packing.
        </p>
        <div className="bg-surface-canvas text-foreground p-card rounded-lg">
          <BentoGrid>
            <BentoGridItem size="feature" asChild>
              <Card className="h-full justify-between">
                <CardHeader>
                  <p className="text-label-12 text-foreground-secondary">
                    FEATURE · 2 COLUMNS / 2 ROWS
                  </p>
                  <p className="text-heading-32 text-foreground mt-3">Build your next chapter</p>
                  <p className="text-copy-16 text-foreground-secondary max-w-reading mt-3">
                    A featured card carries the primary story. Its height grows with the content
                    beside it instead of following a fixed pixel value.
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="bg-brand-subtle text-brand p-card text-copy-14 rounded-lg">
                    A clear callout inside the card, using a paired surface and text role.
                  </p>
                </CardContent>
              </Card>
            </BentoGridItem>
            {[
              ['Resources', 'STANDARD', 'Useful guidance when you need it.'],
              ['Community', 'STANDARD', 'Stay connected with fellow members.'],
            ].map(([title, label, description]) => (
              <BentoGridItem key={title} asChild>
                <Card className="h-full">
                  <CardHeader>
                    <p className="text-label-12 text-foreground-secondary">{label}</p>
                    <p className="text-heading-20 text-foreground mt-3">{title}</p>
                  </CardHeader>
                  <CardContent className="text-copy-14 text-foreground-secondary">
                    {description}
                  </CardContent>
                </Card>
              </BentoGridItem>
            ))}
            <BentoGridItem size="wide" asChild>
              <Card className="h-full">
                <CardHeader>
                  <p className="text-label-12 text-foreground-secondary">WIDE · 2 COLUMNS</p>
                  <p className="text-heading-24 text-foreground mt-3">Partner news</p>
                </CardHeader>
                <CardContent className="text-copy-14 text-foreground-secondary">
                  A wider card makes room for a supporting announcement without making every card
                  equally prominent.
                </CardContent>
              </Card>
            </BentoGridItem>
          </BentoGrid>
        </div>
        <p className="foundation-muted text-copy-14 mt-3">
          Use <code className="font-mono">full</code> for a section-wide announcement and{' '}
          <code className="font-mono">tall</code> only when adjacent cards fill the remaining
          tracks. See Layout/BentoGrid for more compositions and actual portal content cards.
        </p>
      </section>

      <section className="max-w-wide mb-10" aria-labelledby="guide-axes-heading">
        <h2 id="guide-axes-heading" className="text-heading-24">
          Single-axis guides
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-2 mb-4">
          Show only the lines that clarify the relationship. Rows suit stacked steps; columns suit
          compact peers. If neither axis needs a line, use CardGrid or BentoGrid instead.
        </p>
        <div className="gap-grid grid items-start lg:grid-cols-2">
          <div className="foundation-border rounded-lg border p-2 sm:p-4">
            <p className="text-label-12 foundation-accent mb-3">ROW GUIDES</p>
            <GuideGrid columns={1} guides="rows">
              {['Plan', 'Prepare', 'Go'].map((title, index) => (
                <GuideGridCell key={title} className="flex items-center gap-4">
                  <span className="text-label-12-mono text-foreground-secondary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-label-16 text-foreground">{title}</span>
                </GuideGridCell>
              ))}
            </GuideGrid>
          </div>
          <div className="foundation-border rounded-lg border p-2 sm:p-4">
            <p className="text-label-12 foundation-accent mb-3">COLUMN GUIDES</p>
            <GuideGrid columns={{ base: 1, md: 3, lg: 3 }} guides="columns">
              {['Discover', 'Connect', 'Grow'].map((title) => (
                <GuideGridCell key={title} className="text-label-16 text-foreground">
                  {title}
                </GuideGridCell>
              ))}
            </GuideGrid>
          </div>
        </div>
      </section>

      <section className="max-w-wide" aria-labelledby="grid-rules-heading">
        <h2 id="grid-rules-heading" className="text-heading-24">
          Composition &amp; accessibility rules
        </h2>
        <div className="gap-grid mt-4 grid md:grid-cols-2">
          <article className="foundation-card foundation-border p-card rounded-lg border">
            <h3 className="text-heading-20">Composition</h3>
            <ul className="foundation-muted text-copy-14 mt-3 list-disc space-y-2 pl-5">
              <li>Choose max-w-reading, max-w-content or max-w-wide before columns.</li>
              <li>Start with one column; add tracks when content has room.</li>
              <li>Keep cells in source order. Do not use visual reordering to fix hierarchy.</li>
              <li>Keep spans within the active column count and avoid empty holes.</li>
              <li>Avoid nested guide grids. Use a local grid inside a cell only when necessary.</li>
              <li>Bento is for curated sets; do not auto-pack a changing result list into it.</li>
            </ul>
          </article>
          <article className="foundation-card foundation-border p-card rounded-lg border">
            <h3 className="text-heading-20">Access &amp; contrast</h3>
            <ul className="foundation-muted text-copy-14 mt-3 list-disc space-y-2 pl-5">
              <li>Use semantic lists, articles or navigation when the content calls for them.</li>
              <li>Each interactive cell owns its link, target size and visible focus ring.</li>
              <li>Guides never replace labels or express meaning through colour alone.</li>
              <li>
                Keep visible guides at least 3:1 against adjacent surfaces in both themes; the{' '}
                <code className="font-mono">grid-guide</code> role is designed for that job.
              </li>
              <li>Text uses the foreground role paired with its cell surface.</li>
            </ul>
          </article>
        </div>
      </section>
    </FoundationPage>
  )
}

const meta = {
  title: 'Foundations/Grids',
  component: GridFoundation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof GridFoundation>

export default meta
type Story = StoryObj<typeof meta>

export const Overview: Story = {}
