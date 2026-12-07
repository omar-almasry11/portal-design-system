/*
 * The type roles of `tokens/theme.css`, with what each is for. One list for
 * Foundations › Typography and the Tokens › Typography reference table.
 */

export type Category = 'Headings' | 'Buttons' | 'Labels' | 'Copy'
export type TypeRole = { category: Category; name: string; sample: string; usage: string }

export const TYPE_ROLES: TypeRole[] = [
  {
    category: 'Headings',
    name: 'heading-48',
    sample: 'A considered way forward',
    usage: 'Wide page introduction or editorial headline.',
  },
  {
    category: 'Headings',
    name: 'heading-40',
    sample: 'Member experiences',
    usage: 'Primary page heading.',
  },
  {
    category: 'Headings',
    name: 'heading-32',
    sample: 'Resources and guidance',
    usage: 'Major page section.',
  },
  {
    category: 'Headings',
    name: 'heading-24',
    sample: 'Latest guidance',
    usage: 'Card, modal or subsection.',
  },
  {
    category: 'Headings',
    name: 'heading-20',
    sample: 'Saved resources',
    usage: 'Compact component heading.',
  },
  {
    category: 'Buttons',
    name: 'button-16',
    sample: 'Save changes',
    usage: 'Default and prominent actions.',
  },
  { category: 'Buttons', name: 'button-14', sample: 'View details', usage: 'Compact actions.' },
  {
    category: 'Labels',
    name: 'label-16',
    sample: 'Member information',
    usage: 'Large control labels.',
  },
  {
    category: 'Labels',
    name: 'label-14',
    sample: 'Email address',
    usage: 'Default labels, controls, navigation.',
  },
  {
    category: 'Labels',
    name: 'label-12',
    sample: 'LAST UPDATED',
    usage: 'Short tertiary metadata only.',
  },
  {
    category: 'Labels',
    name: 'label-12-mono',
    sample: 'REF 00824',
    usage: 'Short identifiers and keyboard shortcuts.',
  },
  {
    category: 'Copy',
    name: 'copy-18',
    sample: 'Practical tools and updates for your agency.',
    usage: 'Introductory copy.',
  },
  {
    category: 'Copy',
    name: 'copy-16',
    sample: 'The default size for readable interface copy and prose.',
    usage: 'Default long-form and priority copy.',
  },
  {
    category: 'Copy',
    name: 'copy-14',
    sample: 'Helpful context for a compact interface.',
    usage: 'Supporting and compact prose.',
  },
  {
    category: 'Copy',
    name: 'copy-12',
    sample: '*Amounts are based on estimated averages.',
    usage: 'Fine print: disclaimers and footnotes.',
  },
]
