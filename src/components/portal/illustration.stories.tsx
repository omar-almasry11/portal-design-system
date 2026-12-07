import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Illustration } from './illustration'

const meta = {
  title: 'Content/Illustration',
  component: Illustration,
  parameters: {
    docs: {
      description: {
        component: `
A brand line drawing tinted with the \`brand-ink\` role, not the colour saved in the file. The file is used as a mask over a \`bg-brand-ink\` box, so one drawing is Bordeaux in the light theme and Sky in the dark one.

**Use it for** a single-colour drawing on a transparent ground from \`public/placeholders/illustrations/\`: the home greeting, the media of an \`EmptyState\`. Pass the file's own \`width\` and \`height\`, and size it with \`className\` (\`h-16 w-auto\`, \`w-24\`), because it has no size of its own.

**Don't use it for** photographs or full-colour artwork, which a mask flattens to one colour. Never place a line drawing with \`Image\`.

**Accessibility** Decorative only: it is an \`aria-hidden\` \`span\` with no name, so the text beside it must say everything.
`,
      },
    },
  },
  args: {
    src: '/placeholders/illustrations/welcome.svg',
    width: 906,
    height: 1024,
    className: 'w-24',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Illustration>

export default meta
type Story = StoryObj<typeof meta>

/** Tinted with `brand-ink`: Bordeaux in the light theme, Sky in the dark one. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const drawing = canvasElement.querySelector<HTMLElement>('[data-slot="illustration"]')!
    const ink = getComputedStyle(canvasElement.ownerDocument.documentElement)
      .getPropertyValue('--brand-ink')
      .trim()
    const probe = canvasElement.ownerDocument.createElement('span')
    probe.style.color = ink
    canvasElement.append(probe)
    // The colour is the role's, whatever the file was saved in.
    await expect(getComputedStyle(drawing).backgroundColor).toBe(getComputedStyle(probe).color)
    await expect(getComputedStyle(drawing).maskImage).toContain('welcome.svg')
    probe.remove()
  },
}

/** Sized by height; the width follows the drawing's shape. */
export const SizedByHeight: Story = {
  args: {
    src: '/placeholders/illustrations/empty.svg',
    width: 838,
    height: 921,
    className: 'h-16',
  },
}

/** The same file in the dark theme. */
export const Dark: Story = { globals: { theme: 'dark' } }
