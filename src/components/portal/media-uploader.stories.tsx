import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { MediaUploader, type UploadItem } from './media-uploader'

const sample: UploadItem[] = [
  { id: '1', name: 'brochure-2026.pdf', sizeLabel: '2.4 MB', status: 'done' },
  { id: '2', name: 'hero-image.jpg', sizeLabel: '5.1 MB', status: 'uploading', progress: 62 },
  {
    id: '3',
    name: 'promo-video.mov',
    sizeLabel: '240 MB',
    status: 'error',
    error: 'Exceeds 25 MB limit',
  },
]

function Demo() {
  const [files, setFiles] = useState<UploadItem[]>(sample)
  return (
    <div className="w-[28rem] max-w-full">
      <MediaUploader
        files={files}
        hint="PDF, JPG, PNG up to 25 MB"
        onRemove={(id) => setFiles((f) => f.filter((x) => x.id !== id))}
        onSelect={(selected) =>
          setFiles((f) => [
            ...f,
            ...selected.map((file, i) => ({
              id: `new-${i}-${file.name}`,
              name: file.name,
              sizeLabel: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
              status: 'done' as const,
            })),
          ])
        }
      />
    </div>
  )
}

const meta = {
  title: 'Form Controls/MediaUploader',
  component: MediaUploader,
  parameters: {
    docs: {
      description: {
        component: `The upload area: a dropzone with a list of files under it, each uploading, done or failed. It only draws the state. The parent owns \`files\` and does the upload from \`onSelect\`.

**Use it for** choosing files inside a form control. \`ImageField\` uses it in its panel, and \`PendingUploadField\` shows it disabled for uploads \`mp-core\` cannot store yet.

**Don't use it for** a record's single picture or banner (use \`ImageField\`) or for video links (use \`VideoUrlList\`).

**Accessibility** The dropzone has \`role="button"\` and is in the tab order; Enter or Space opens the file picker. When \`disabled\`, it has \`aria-disabled\`, leaves the tab order and disables the hidden file input too. Each file's remove button is named "Remove" plus the file name.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MediaUploader>

export default meta

export const WithFiles: StoryObj = { render: () => <Demo /> }
export const Empty: StoryObj = {
  render: () => (
    <div className="w-[28rem] max-w-full">
      <MediaUploader hint="PDF, JPG, PNG up to 25 MB" />
    </div>
  ),
}

/**
 * Disabled must mean unreachable. The picker is `sr-only`, which clips it but leaves it
 * in the tab order — so without `disabled` on the input itself a disabled dropzone put an
 * unnamed, invisible file control in the form's tab sequence.
 */
export const DisabledIsNotTabbable: StoryObj<typeof MediaUploader> = {
  args: { disabled: true, hint: 'JPG or PNG' },
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const input = canvasElement.querySelector('input[type="file"]')
    expect(input).toBeDisabled()
    expect(canvasElement.querySelector('[role="button"]')).toHaveAttribute('aria-disabled', 'true')
  },
}
