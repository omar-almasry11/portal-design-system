import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DocumentList } from './document-list'

const meta = {
  title: 'Table & List/DocumentList',
  component: DocumentList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A bordered list of downloadable documents: a file icon, the name, an optional type label and a line of details such as size and date, with a download control at the end of each row. An empty list shows an \`EmptyState\` with \`emptyTitle\`.

**Use it for** a record's files: membership documents, a partner's documents, an offer's attachments. Pass \`action\` on an item to replace the download control with a management control.

**Don't use it for** photos (use \`MediaGallery\`) or rows with columns to sort (use \`DataTable\`).

**Accessibility** The list is a \`ul\`. Each row has two links to the same file: the name, and an icon link labelled "Download" followed by the name. Both show a focus ring. The label follows the reader's language.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    documents: [
      {
        id: 'contract-1',
        name: '2026 Commission Agreement.pdf',
        href: '#',
        typeLabel: 'Commission contract',
        meta: '5.8 MB · Updated Jul 4, 2026',
      },
      {
        id: 'guide-1',
        name: 'Air booking guide.pdf',
        href: '#',
        typeLabel: 'Sales resource',
        meta: '1.2 MB · Updated Jun 18, 2026',
      },
    ],
  },
} satisfies Meta<typeof DocumentList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Manageable: Story = {
  args: {
    documents: [
      {
        id: 'managed-1',
        name: 'Partner profile image.png',
        href: '#',
        meta: '39.37 KB · Uploaded Jan 13, 2025',
        action: (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive-strong hover:text-destructive-strong"
            aria-label="Remove Partner profile image.png"
          >
            <X />
          </Button>
        ),
      },
    ],
  },
}
export const Empty: Story = { args: { documents: [] } }
