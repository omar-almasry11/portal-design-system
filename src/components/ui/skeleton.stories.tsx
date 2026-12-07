import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Skeleton } from './skeleton'

const meta = {
  title: 'Feedback & Status/Skeleton',
  component: Skeleton,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A pulsing block that holds the place of content while it loads. The portal draws it in \`CardGridSkeleton\`, in the loading rows of \`DataTable\` and on the loading page of a news post.

**Use it for** content whose shape is known before it arrives: size each block with width, height and radius classes to match the text, image or avatar it stands for.

**Don't use it for** a task with a known length (use \`Progress\`), a list that came back with nothing (use \`EmptyState\`), or a grid of cards (use \`CardGridSkeleton\`).

**Accessibility** It is a plain \`div\` with no role and no text, so a screen reader hears nothing. Say that the region is loading yourself, with \`aria-busy\` on the container or a visually hidden status message.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

/** One line of text. */
export const Default: Story = { args: { className: 'h-4 w-64' } }

/** A paragraph: lines of the same height, the last one shorter. */
export const Paragraph: Story = {
  render: () => (
    <div aria-busy="true" className="grid w-80 gap-2">
      <span className="sr-only">Loading the offer description</span>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  ),
}

/** An advisor row: a round avatar beside a name and a role. */
export const AvatarWithText: Story = {
  render: () => (
    <div aria-busy="true" className="flex w-80 items-center gap-3">
      <span className="sr-only">Loading the advisor</span>
      <Skeleton className="size-10 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  ),
}

/** A content card: the image, then the partner, title and summary lines. */
export const Card: Story = {
  render: () => (
    <div aria-busy="true" className="w-80 overflow-hidden rounded-xl border">
      <span className="sr-only">Loading the partner offer</span>
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  ),
}

/** Rows of a list, as a table shows while its first page loads. */
export const Rows: Story = {
  render: () => (
    <div aria-busy="true" className="grid w-96 gap-4">
      <span className="sr-only">Loading the advisors</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  ),
}
