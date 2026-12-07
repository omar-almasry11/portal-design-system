import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'

import { TagInput } from './tag-input'

const meta = {
  title: 'Form Controls/TagInput',
  component: TagInput,
  parameters: {
    docs: {
      description: {
        component: `A text field that turns what is typed into removable tags. \`FieldRenderer\` draws it for a \`tags\` field. A tag already in the list, in any letter case, is not added twice, and \`max\` caps the count.

**Use it for** short free text entries the user makes up: keywords, skills, destinations.

**Don't use it for** values picked from a known list (use \`Combobox\` with \`multiple\`) or for video links (use \`VideoUrlList\`).

**Accessibility** Enter adds the typed tag, as does the plus button (named "Add tag"); Backspace in the empty field removes the last tag. The text field is named by \`aria-label\` ("Add a tag" unless set) and takes \`id\`, \`aria-describedby\` and \`aria-invalid\`. Each tag's remove button is named "Remove" plus the tag.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
  args: { value: [], onChange: () => {} },
} satisfies Meta<typeof TagInput>

export default meta
type Story = StoryObj<typeof meta>

/** Keyword tags — type and press Enter (or the + button); Backspace on an empty field removes the last. */
export const KeywordTags: Story = {
  render: () => {
    const [tags, setTags] = useState<string[]>(['luxury', 'river cruise', 'europe'])
    return <TagInput value={tags} onChange={setTags} placeholder="Add keyword tags…" />
  },
}

export const Destinations: Story = {
  render: () => {
    const [tags, setTags] = useState<string[]>(['Italy', 'Croatia'])
    return (
      <TagInput
        value={tags}
        onChange={setTags}
        placeholder="Add a destination…"
        aria-label="Add a destination"
      />
    )
  },
}

/** Capped at 5 tags — the field disables once the max is reached. */
export const WithMax: Story = {
  render: () => {
    const [tags, setTags] = useState<string[]>([
      'luxury',
      'river cruise',
      'europe',
      'family travel',
      'wellness',
    ])
    return <TagInput value={tags} onChange={setTags} max={5} />
  },
}

export const Empty: Story = {
  render: () => {
    const [tags, setTags] = useState<string[]>([])
    return <TagInput value={tags} onChange={setTags} />
  },
}
