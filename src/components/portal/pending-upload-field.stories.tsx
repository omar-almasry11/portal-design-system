import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { PendingUploadField } from './pending-upload-field'

const meta = {
  title: 'Form Controls/PendingUploadField',
  component: PendingUploadField,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The upload control a member will get, shown switched off with the reason stated. It draws the \`MediaUploader\` dropzone disabled, with its format hint, and a short note below saying what the upload is waiting on.

**Use it for** a file or image field whose form is live before the portal can store the file, such as the image library and contract uploads on the partner profile form.

**Don't use it for** an upload that works; use \`MediaUploader\`, or \`ImageField\` for a single picture.

**Accessibility** The dropzone has \`aria-disabled\` and is taken out of the Tab order, and its file input is disabled, so nothing can be chosen. The note is ordinary text beside a decorative icon hidden from screen readers.
        `,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    accept: 'image/*',
    hint: 'JPG or PNG, landscape works best',
    note: 'An image library for your profile is coming soon. Your profile picture and banner are set by web address in Profile Details today.',
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PendingUploadField>

export default meta
type Story = StoryObj<typeof meta>

/** An image upload that is not available yet: the dropzone is inert and the note says why. */
export const Images: Story = {
  play: async ({ canvas, canvasElement }) => {
    const dropzone = canvas.getByRole('button')
    await expect(dropzone).toHaveAttribute('aria-disabled', 'true')
    await expect(dropzone).toHaveAttribute('tabindex', '-1')
    await expect(canvasElement.querySelector('input[type="file"]')).toBeDisabled()
    await expect(canvas.getByText(/image library for your profile is coming soon/)).toBeVisible()
  },
}

/** A document upload: `accept` and `hint` describe the files the live control will take. */
export const Documents: Story = {
  args: {
    accept: '.pdf,.doc,.docx',
    hint: 'PDF or Word document',
    note: 'Contract uploads are coming soon. Until then, send the contract to your partner relations contact.',
  },
}

/** Without a `hint`, the dropzone shows only its own prompt above the note. */
export const NoHint: Story = {
  args: {
    hint: undefined,
    note: 'Offer images are coming soon. Your offer will be published with your partner logo.',
  },
}

/** A longer note wraps beside its icon. Keep it to one sentence where you can. */
export const LongNote: Story = {
  args: {
    accept: '.pdf',
    hint: 'PDF up to 25 MB',
    note: 'Brochure uploads are coming soon. Until then, add a link to your brochure in the Links section of this form, and advisors will be able to open it from your profile in a new tab.',
  },
}
