import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import type { ReactNode } from 'react'
import { expect, within } from 'storybook/test'

import { FoundationPage } from '@/components/foundations/foundation-page'
import { Monogram, Wordmark } from '@/components/portal/logo'
import { PortalLogo } from '@/components/portal/portal-sidebar'

function IdentityCard({
  title,
  role,
  usage,
  children,
}: {
  title: string
  role: string
  usage: string
  children: ReactNode
}) {
  return (
    <article className="foundation-border foundation-card rounded-lg border p-5">
      <div className="foundation-inset flex min-h-32 items-center justify-center rounded-md p-6">
        {children}
      </div>
      <p className="foundation-accent text-label-12 mt-4 font-semibold tracking-wide uppercase">
        {role}
      </p>
      <h3 className="foundation-text text-heading-20 mt-1 mb-0">{title}</h3>
      <p className="foundation-muted text-copy-14 mt-2">{usage}</p>
    </article>
  )
}

function RuleList({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="foundation-border foundation-card rounded-lg border p-5">
      <h3 className="foundation-text text-heading-20">{title}</h3>
      <ul className="foundation-muted text-copy-14 mt-3 list-disc space-y-2 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  )
}

function LogosFoundation() {
  return (
    <FoundationPage
      title="Logos"
      description="The portal ships two placeholder marks: a wordmark and a compact monogram. They hold the size, clear space and colour behaviour of a product logo. Replace them with your own logo."
    >
      <section className="mb-10" aria-labelledby="identity-heading">
        <h2 id="identity-heading" className="foundation-text text-heading-24">
          The two marks
        </h2>
        <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">
          The wordmark leads. The monogram stands in for it only where space is too tight for the
          wordmark to stay legible. Both are placeholders, meant to be replaced.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <IdentityCard
            title="Wordmark"
            role="Primary mark (placeholder)"
            usage="Use in product navigation and on product surfaces whenever the complete wordmark stays legible."
          >
            <div data-logo-standalone>
              <Wordmark className="foundation-text w-logo-wordmark h-auto max-w-full" />
            </div>
          </IdentityCard>
          <IdentityCard
            title="Monogram"
            role="Compact mark (placeholder)"
            usage="Use only when the complete wordmark cannot stay legible, such as in narrow navigation."
          >
            <div data-logo-standalone>
              <Monogram className="foundation-text h-logo-monogram w-auto" />
            </div>
          </IdentityCard>
        </div>
      </section>

      <section className="mb-10" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading" className="foundation-text text-heading-24">
          Approved application appearances
        </h2>
        <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">
          Logo components inherit <code className="font-mono">currentColor</code>. Apply only a
          documented semantic foreground with sufficient contrast against its surface.
        </p>
        <div className="grid gap-4 lg:grid-cols-3">
          <article className="foundation-border foundation-card rounded-lg border p-5">
            <div className="bg-card foundation-border flex min-h-28 items-center justify-center rounded-md border p-6">
              <Wordmark className="text-foreground w-logo-wordmark h-auto max-w-full" />
            </div>
            <h3 className="foundation-text text-heading-20 mt-4">Default ink</h3>
            <p className="foundation-muted text-copy-14 mt-1">
              <code className="font-mono">text-foreground</code> on light application surfaces.
            </p>
          </article>
          <article className="foundation-border foundation-card rounded-lg border p-5">
            <div className="bg-brand-surface flex min-h-28 items-center justify-center rounded-md p-6">
              <Wordmark className="text-brand-surface-foreground w-logo-wordmark h-auto max-w-full" />
            </div>
            <h3 className="foundation-text text-heading-20 mt-4">Brand surface</h3>
            <p className="foundation-muted text-copy-14 mt-1">
              Use the paired brand-surface foreground, not a guessed palette value.
            </p>
          </article>
          <article className="foundation-border foundation-card rounded-lg border p-5">
            <div className="bg-brand flex min-h-28 items-center justify-center rounded-md p-6">
              <Wordmark className="text-brand-foreground w-logo-wordmark h-auto max-w-full" />
            </div>
            <h3 className="foundation-text text-heading-20 mt-4">Inverse brand</h3>
            <p className="foundation-muted text-copy-14 mt-1">
              <code className="font-mono">text-brand-foreground</code> on{' '}
              <code className="font-mono">bg-brand</code>.
            </p>
          </article>
        </div>
      </section>

      <section className="mb-10" aria-labelledby="responsive-heading">
        <h2 id="responsive-heading" className="foundation-text text-heading-24">
          Responsive navigation lockup
        </h2>
        <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">
          The production component uses the complete wordmark from the medium breakpoint upward and
          swaps to the product mark only when navigation space becomes constrained.
        </p>
        <div className="foundation-border foundation-card rounded-lg border p-5">
          <div className="bg-sidebar foundation-border rounded-md border p-5">
            <PortalLogo className="text-brand-ink" href="/home" />
          </div>
          <p className="foundation-muted text-label-12 mt-4">
            Resize the Storybook canvas to verify the same component at both sides of the{' '}
            <code className="font-mono">md</code> breakpoint.
          </p>
        </div>
      </section>

      <section className="mb-10" aria-labelledby="space-heading">
        <h2 id="space-heading" className="foundation-text text-heading-24">
          Clear space and application minimums
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="foundation-border foundation-card rounded-lg border p-5">
            <div
              className="foundation-border foundation-inset flex min-h-40 items-center justify-center rounded-md border border-dashed p-6"
              data-logo-clearspace
            >
              <Wordmark aria-hidden className="foundation-text w-logo-wordmark h-auto max-w-full" />
            </div>
            <p className="foundation-muted text-copy-14 mt-3">
              Keep clear space about equal to the height of the lowercase letters in the wordmark on
              every side. The surrounding layout owns this space. It is not baked into the SVG.
            </p>
          </div>
          <div className="foundation-border foundation-card overflow-hidden rounded-lg border">
            <dl className="foundation-divide divide-y">
              {[
                ['Wordmark', '180px standard · 144px minimum', 'w-logo-wordmark'],
                ['Compact monogram', '28px minimum height', 'h-logo-mark'],
                ['Footer monogram', '32px minimum height', 'h-logo-monogram'],
              ].map(([asset, size, utility]) => (
                <div key={asset} className="grid gap-1 p-4 sm:grid-cols-[1fr_1fr]">
                  <div>
                    <dt className="text-copy-14 font-semibold">{asset}</dt>
                    <dd className="foundation-muted text-label-12 mt-1">{size}</dd>
                  </div>
                  <dd className="foundation-detail text-label-12 font-mono sm:text-right">
                    {utility}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mb-10 grid gap-4 lg:grid-cols-2" aria-label="Logo usage rules">
        <RuleList
          title="Do"
          items={[
            'Use the complete wordmark whenever it stays legible.',
            'Preserve the original aspect ratio and keep the required clear space.',
            'Use semantic foreground/background pairs from the colour foundation.',
            'Replace the placeholder shapes with your own logo, keeping the same props.',
          ]}
        />
        <RuleList
          title="Do not"
          items={[
            'Use the monogram as the default replacement for the wordmark.',
            'Stretch, rotate, typeset, redraw, crop or add effects to a supplied mark.',
            'Place a mark over uncontrolled photography without a tested contrast treatment.',
            'Recolor a mark with a raw palette value or an unsupported text/background pair.',
          ]}
        />
      </section>

      <section aria-labelledby="accessibility-heading">
        <h2 id="accessibility-heading" className="foundation-text text-heading-24">
          Accessible naming
        </h2>
        <div className="foundation-border foundation-card mt-4 rounded-lg border p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="foundation-text text-heading-20">Standalone identity</h3>
              <p className="foundation-muted text-copy-14 mt-2">
                The SVG exposes an image role and a concise brand name. Override its label only when
                the visible identity genuinely has a more specific name.
              </p>
            </div>
            <div>
              <h3 className="foundation-text text-heading-20">Named context</h3>
              <p className="foundation-muted text-copy-14 mt-2">
                When a link or adjacent text already supplies the name, pass{' '}
                <code className="font-mono">aria-hidden</code> to avoid duplicate announcements. The
                production home lockup follows this pattern.
              </p>
            </div>
          </div>
        </div>
      </section>
    </FoundationPage>
  )
}

const meta = {
  title: 'Foundations/Logos',
  component: LogosFoundation,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof LogosFoundation>

export default meta
type Story = StoryObj<typeof meta>

export const Overview: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('heading', { name: 'Logos' })).toBeTruthy()

    const standaloneLogos = [
      ...canvasElement.querySelectorAll<SVGElement>('[data-logo-standalone] svg'),
    ]
    expect(standaloneLogos.length).toBe(2)
    for (const logo of standaloneLogos) {
      expect(logo.getAttribute('role')).toBe('img')
      expect(logo.getAttribute('aria-label')).toBeTruthy()
      expect(logo.getAttribute('aria-hidden')).toBeNull()
    }

    const homeLink = canvas.getByRole('link', { name: 'Portal home' })
    const responsiveMarks = [...homeLink.querySelectorAll('svg')]
    expect(responsiveMarks.length).toBe(2)
    for (const logo of responsiveMarks) {
      expect(logo.getAttribute('aria-hidden')).toBe('true')
      expect(logo.getAttribute('role')).toBeNull()
      expect(logo.getAttribute('aria-label')).toBeNull()
    }

    expect(canvasElement.querySelector('[data-logo-clearspace]')).toBeTruthy()
  },
}
