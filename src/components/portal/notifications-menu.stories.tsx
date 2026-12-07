import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { NotificationsMenu } from './notifications-menu'

const meta = {
  title: 'Navigation/NotificationsMenu',
  component: NotificationsMenu,
  parameters: {
    docs: {
      description: {
        component: `The bell in the header: a button with an unread count that opens a panel of recent notifications,
with "Mark all read" and a link to \`/notifications\`. The list is placeholder data until the
backend notifications feed replaces it; it takes no props.

**Use it for** the notifications control in \`PortalHeader\`, which draws it only in the shells that
have notifications.

**Don't use it for** confirming an action the user just took (use a toast, see \`Toaster\`).

**Accessibility** The bell is a \`Button\` named "Notifications", with the unread count in its name
when there is one. The panel is a Radix \`Popover\`: focus moves into it, Escape closes it and focus
returns to the bell. Its text is English only until the real feed arrives.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof NotificationsMenu>

export default meta
type Story = StoryObj<typeof meta>

/** Click the bell to open the menu. Items mark as read on click; the unread badge updates. */
export const Default: Story = {}
