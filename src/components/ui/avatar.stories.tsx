import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from './avatar'

const meta = {
  title: 'Content/Avatar',
  component: Avatar,
  subcomponents: { AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A round picture of a person, built on the Radix Avatar primitive, in three sizes (\`sm\`, \`default\`, \`lg\`). \`AvatarImage\` shows the photo, and \`AvatarFallback\` shows in its place until the photo has loaded or when it fails, usually as the person's initials.

**Use it for** the signed-in user in \`PortalHeader\` and \`ProfileMenu\`, and for a person beside their name. \`AvatarGroup\` overlaps several avatars and \`AvatarGroupCount\` shows how many more there are.

**Don't use it for** a partner's or agency's logo: use \`PlaceholderLogo\` until the record has one.

**Accessibility** The avatar is not focusable and has no name of its own. Give \`AvatarImage\` an \`alt\` that names the person, or an empty \`alt\` when the name is written beside it. Fallback initials are read as text.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Fallback: Story = {
  render: () => (
    <Avatar>
      <AvatarFallback>OA</AvatarFallback>
    </Avatar>
  ),
}

export const WithImage: Story = {
  render: () => (
    <Avatar>
      <AvatarImage src="/placeholders/people/portrait.svg" alt="Member" className="object-cover" />
      <AvatarFallback>OA</AvatarFallback>
    </Avatar>
  ),
}
