import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Button } from '@/components/ui/button'
import { Banner } from './banner'
import { MediaBox } from './content-card'

const meta = {
  title: 'Feedback & Status/Banner',
  component: Banner,
  parameters: {
    docs: {
      description: {
        component: `A single horizontal strip for a promotion, an announcement or a notice: a title, an optional
description, icon and action, in seven tones. With \`media\` the image stacks above the text in a
narrow column and sits beside it once the banner is wide enough.

**Use it for** the calls to action on the home page (a booking tool, marketing enrolment, a social tool), the
partner feedback prompt on \`/partners\`, and page-level notices.

**Don't use it for** a grid of call-to-action cards (use \`FeatureGrid\`), confirming something that
just happened (use a toast, see \`Toaster\`).

**Accessibility** The title is an \`h3\`. The banner is static content with no live-region role, so
it is not announced when it appears. The \`warning\` tone is colour only: say what is wrong in the
title.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'primary', 'accent', 'info', 'warning', 'surface', 'inverse'],
    },
    mediaPosition: { control: 'inline-radio', options: ['start', 'end'] },
    actionPlacement: { control: 'inline-radio', options: ['end', 'below'] },
  },
  args: {
    title: 'Enroll in 2026 marketing for FREE.',
    description: 'Learn more about what our marketing team can do for your business.',
    action: <Button size="sm">Get started</Button>,
  },
} satisfies Meta<typeof Banner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Primary: Story = {
  args: {
    variant: 'primary',
    action: (
      <Button variant="secondary" size="sm">
        Get started
      </Button>
    ),
  },
}
export const Accent: Story = { args: { variant: 'accent' } }
export const Info: Story = {
  args: { variant: 'info', title: 'New newsletter issue out now.', action: undefined },
}
export const Warning: Story = {
  args: {
    variant: 'warning',
    title: 'Your profile is incomplete.',
    description: 'Complete it to get verified.',
  },
}

/** The action under the description, aligned with the text (the partner feedback banner). */
export const ActionBelow: Story = {
  args: {
    variant: 'surface',
    actionPlacement: 'below',
    title: 'Have feedback on a partner?',
    description:
      'Noticed something great or something that could be improved? Share your feedback on any partner you’ve worked with to help us improve your experience.',
    action: <Button>Share Feedback</Button>,
  },
}

/** Among the cards of a content page (the home page's CTA banners). */
export const Surface: Story = { args: { variant: 'surface' } }

/** A dark promotional strip for a booking tool. */
export const Inverse: Story = {
  args: {
    variant: 'inverse',
    title: 'Book easier, faster and more profitably.',
    description: undefined,
    action: <Button>Launch the booking tool</Button>,
  },
}

/**
 * Edge-to-edge media after the text (a marketing enrolment banner). The media stacks
 * above the text until the banner's own width — not the viewport — has room for both.
 */
export const WithMediaEnd: Story = {
  args: {
    variant: 'surface',
    title: 'Enroll in 2026 marketing for FREE.',
    description: 'Learn more from our marketing team',
    action: undefined,
    media: <MediaBox label="Marketing" />,
    mediaPosition: 'end',
  },
}

/** Media before the text with an outline button (a social media tool banner). */
export const WithMediaStart: Story = {
  args: {
    variant: 'surface',
    title: 'Social media made easy.',
    description: undefined,
    action: <Button variant="secondary">Try now</Button>,
    media: <MediaBox label="Social media" />,
    mediaPosition: 'start',
  },
}

/** The same media banner squeezed into a narrow column: media stacks above the text. */
export const WithMediaNarrow: Story = {
  ...WithMediaStart,
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
}
