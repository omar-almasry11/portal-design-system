import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { toast } from 'sonner'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Button } from './button'
import { Toaster } from './sonner'

/**
 * The one toast host (mounted once in the root layout) and the four kinds of toast. Toasts are
 * for confirming something that already happened ("Profile saved"); validation errors belong
 * on the field, not in a toast (STANDARDS.md § Error Handling).
 */
function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast.success('Profile saved')}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.info('Your changes are being reviewed')}>
        Info
      </Button>
      <Button variant="outline" onClick={() => toast.warning('Your session ends in 5 minutes')}>
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.error("We couldn't save your changes. Try again.")}
      >
        Error
      </Button>
      <Toaster containerAriaLabel="Status messages" />
    </div>
  )
}

const meta = {
  title: 'Overlay/Toaster',
  component: ToastDemo,
  parameters: {
    docs: {
      description: {
        component: `The one toast host, mounted once in the root layout; fire toasts with \`toast()\` from \`sonner\`. It
follows the portal's theme (\`ThemeProvider\`).

**Use it for** confirming something that already happened, such as "Profile saved", or saying that
an action could not be completed. Do not mount a second \`Toaster\`.

**Don't use it for** validation errors, which belong on the field, a decision the user must make
(use \`ConfirmDialog\`), or a notice that should stay on the page (use \`Banner\`).

**Behaviour** A toast opens in a corner of the window, above the page, and goes by itself after a
few seconds. It never takes focus and never stops the person working. Several toasts stack.

**Content** One short sentence that says what happened, naming the thing: "Profile saved", not
"Success". No title and body pair, and nothing the person must read to carry on, because it
disappears.

**Accessibility** Toasts appear in a labelled live region, where screen readers announce them; the
root layout names it with \`containerAriaLabel\`. Each kind has its own icon, so the meaning does
not rest on colour.`,
      },
    },
    layout: 'centered',
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ToastDemo>

export default meta
type Story = StoryObj<typeof meta>

/** Firing a toast shows it in the labelled live region, where screen readers announce it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Success' }))

    const body = within(document.body)
    await waitFor(() => expect(body.getByText('Profile saved')).toBeVisible())
    expect(body.getByRole('region', { name: /Status messages/ })).toBeTruthy()
  },
}
