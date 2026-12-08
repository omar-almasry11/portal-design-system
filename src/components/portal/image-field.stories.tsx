import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { ImageField } from './image-field'

const SAMPLE =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzc0MjIzOCIvPjwvc3ZnPg=='

const meta = {
  title: 'Form Controls/ImageField',
  component: ImageField,
  parameters: {
    docs: {
      description: {
        component: `The edit control for a single image on a record: the profile picture (\`shape="square"\`) and the banner. Selecting the image opens a panel to upload a file, paste a URL or remove the image. Upload and Remove save at once through one \`mp-core\` endpoint; a pasted URL saves with the rest of the form.

**Use it for** one image stored as a URL on a record.

**Don't use it for** a set of files (use \`MediaUploader\`) or for video links (use \`VideoUrlList\`).

**Accessibility** The trigger is a button with \`aria-haspopup="dialog"\` and \`aria-expanded\`, named from \`label\` and whether there is an image to change or add. The "Change" hint appears on keyboard focus as well as on hover. A failed upload or removal shows the server's message with \`role="alert"\`.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-lg">
        <Story />
      </div>
    ),
  ],
  args: { value: '', onChange: () => {}, label: 'Banner' },
} satisfies Meta<typeof ImageField>

export default meta
type Story = StoryObj<typeof meta>

/** Empty: the control still reads as an image, not as a text input. */
export const Empty: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Banner — add an image')).toBeVisible()
    expect(canvas.getByText('No image yet')).toBeVisible()
  },
}

/** A banner previews wide and cropped, matching how the profile hero renders it. */
export const Banner: Story = {
  args: { value: SAMPLE },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Banner — change image')).toBeVisible()
  },
}

/**
 * A profile picture fills its column like the banner field; the logo stays contained
 * and centered inside the card, not cropped to fill.
 */
export const ProfilePicture: Story = {
  args: { value: SAMPLE, label: 'Profile Picture', shape: 'square' },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Profile Picture — change image')).toBeVisible()
  },
}

/** With an upload handler, the panel offers the dropzone and says what saves when. */
export const WithUpload: Story = {
  args: {
    value: SAMPLE,
    onUpload: fn(async () => ({ ok: true as const, url: SAMPLE })),
    onRemove: fn(async () => ({ ok: true as const, url: '' })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByLabelText('Banner — change image'))

    const panel = within(document.body)
    // The popover's enter animation starts at opacity 0, so it is present before it is
    // visible — assert through waitFor rather than racing the first frame.
    await waitFor(() =>
      expect(panel.getByText(/Uploading or removing saves right away/)).toBeVisible(),
    )
    const imageElement = canvas.getByLabelText('Banner — change image')
    const editorElement = panel
      .getByText(/Uploading or removing saves right away/)
      .closest('[data-slot="popover-content"]')!
    // Keep the image visible as context: the editor sits flush beside it with the design
    // system's 8px gap. Radix may flip it to the left when the right edge is constrained.
    await waitFor(() => {
      const image = imageElement.getBoundingClientRect()
      const editor = editorElement.getBoundingClientRect()
      const gap = editor.left >= image.right ? editor.left - image.right : image.left - editor.right
      expect(editor.right <= image.left || editor.left >= image.right).toBe(true)
      expect(gap).toBeGreaterThanOrEqual(7)
      expect(gap).toBeLessThanOrEqual(9)
      expect(editor.left).toBeGreaterThanOrEqual(16)
      expect(editor.right).toBeLessThanOrEqual(window.innerWidth - 16)
    })
    expect(panel.getByRole('button', { name: /Drag & drop/ })).toBeVisible()
    expect(panel.getByRole('button', { name: 'Remove image' })).toBeVisible()
  },
}

/** No upload handler means no dropzone — the panel says so rather than offering one. */
export const UploadUnavailable: Story = {
  args: { value: SAMPLE },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByLabelText('Banner — change image'))

    const panel = within(document.body)
    await waitFor(() => expect(panel.getByText(/File upload is not available/)).toBeVisible())
    expect(panel.queryByRole('button', { name: /Drag & drop/ })).toBeNull()
  },
}

/** Pasting a URL is an ordinary field edit — it commits through `onChange`, not the API. */
export const PasteUrl: Story = {
  render: function PasteUrlStory() {
    const [value, setValue] = useState('')
    return (
      <>
        <ImageField value={value} onChange={setValue} label="Banner" />
        <p data-testid="value">{value || '(empty)'}</p>
      </>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByLabelText('Banner — add an image'))

    const panel = within(document.body)
    await userEvent.type(await panel.findByLabelText('Or paste an image URL'), SAMPLE)
    await userEvent.click(panel.getByRole('button', { name: 'Apply' }))

    await waitFor(() => expect(canvas.getByTestId('value')).toHaveTextContent('data:image/svg'))
  },
}

/**
 * A failed upload keeps the panel open and shows the server's own message, which says
 * what to do differently — not a generic failure.
 */
export const UploadError: Story = {
  args: {
    value: SAMPLE,
    onUpload: fn(async () => ({
      ok: false as const,
      message: 'This image is larger than 5 MB. Please upload a smaller file.',
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByLabelText('Banner — change image'))

    const panel = within(document.body)
    // The file input is `sr-only` inside the dropzone, so it is reached by query
    // rather than by role — that is the same path a real click through the dropzone takes.
    const dropzone = await panel.findByRole('button', { name: /Drag & drop/ })
    const input = dropzone.querySelector<HTMLInputElement>('input[type="file"]')
    await userEvent.upload(input!, new File(['x'], 'huge.png', { type: 'image/png' }))

    expect(await panel.findByRole('alert')).toHaveTextContent('larger than 5 MB')
  },
}

/** A URL that will not load degrades to a labelled empty state, not a broken image icon. */
export const BrokenUrl: Story = {
  args: { value: 'https://example.invalid/missing.png' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(await canvas.findByText('That URL did not load')).toBeVisible()
  },
}

export const Disabled: Story = {
  args: { value: SAMPLE, disabled: true },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Banner — change image')).toBeDisabled()
  },
}
