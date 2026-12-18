import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'

const meta = {
  title: 'Navigation/Breadcrumb',
  component: Breadcrumb,
  subcomponents: {
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
    BreadcrumbSeparator,
    BreadcrumbEllipsis,
  },
  parameters: {
    docs: {
      description: {
        component: `A trail of links from a section down to the current page. It is composed from \`BreadcrumbList\`,
\`BreadcrumbItem\`, \`BreadcrumbLink\`, \`BreadcrumbPage\` and \`BreadcrumbSeparator\`;
\`BreadcrumbEllipsis\` stands in for levels left out.

**Use it for** showing where a detail page sits and giving a way back to its list, as \`DetailView\`
does above a record. \`BreadcrumbLink\` takes \`asChild\`, so it can wrap a Next \`Link\`.

**Don't use it for** moving between sibling pages of one section (use \`RouteTabs\`), or for the
main menu (use \`PortalSidebar\`).

**Accessibility** It is a \`nav\` landmark named "Breadcrumb" in the reader's language, around an ordered list.
\`BreadcrumbPage\` marks the last item with \`aria-current="page"\` and is not a real link. The
separators and the ellipsis are hidden from screen readers.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Partners</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Riverwyn Waterways</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
}
