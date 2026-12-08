import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { RichTextEditor } from './rich-text-editor'

/**
 * The rich-text control of every edit form (selling points, About, payment details…). It offers
 * meaning, never looks: bold, italic, lists and links, plus two heading levels in the `full`
 * preset. Text pasted from Word, Google Docs or a web page keeps its words and structure and loses
 * its fonts, colours, sizes, images and scripts. It writes only the HTML `mp-core`'s sanitiser keeps.
 */
const meta = {
  title: 'Forms/RichTextEditor',
  component: RichTextEditor,
  parameters: {
    docs: {
      description: {
        component: `The rich-text control of every edit form (selling points, About, payment details), built on Tiptap. It offers meaning, never looks: bold, italic, lists and links, plus two heading levels in the \`full\` preset. Pasted text keeps its words and structure and loses its fonts, colours, sizes, images and scripts. It writes only the HTML that \`mp-core\`'s sanitiser keeps.

**Use it for** text that needs emphasis, lists or links.

**Don't use it for** plain text (use \`Textarea\`) or a single line (use \`Input\`).

**Accessibility** The editing area is a multi-line \`role="textbox"\` that carries the field's \`id\`, \`aria-label\`, \`aria-describedby\` and \`aria-invalid\`, so its label, help and error belong to it. The buttons sit in a \`role="toolbar"\` and say whether they are on (\`aria-pressed\`). The usual shortcuts work (⌘B, ⌘I, ⌘⇧7, ⌘⇧8).`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    value:
      '<p>Book with <strong>us</strong> for <em>exclusive</em> amenities:</p><ul><li><p>Room upgrade on arrival</p></li><li><p>Daily breakfast for two</p></li></ul>',
    onChange: fn(),
    'aria-label': 'Selling points',
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <div className="max-w-xl">
        <RichTextEditor
          {...args}
          value={value}
          onChange={(next) => {
            setValue(next)
            args.onChange(next)
          }}
        />
      </div>
    )
  },
} satisfies Meta<typeof RichTextEditor>

export default meta
type Story = StoryObj<typeof meta>

/** The basic preset: bold, italic, lists and links. */
export const Basic: Story = {}

/** The full preset adds a heading and a subheading, for an About text. */
export const Full: Story = {
  args: {
    preset: 'full',
    'aria-label': 'About',
    value: '<h2>Our story</h2><p>Family travel since 1990.</p>',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(await canvas.findByRole('button', { name: 'Heading' })).toBeVisible()
  },
}

/** Old content loads as it is: `b` and `i` show as bold and italic and save as `strong` and `em`. */
export const LegacyContent: Story = {
  args: { value: '<p><b>Bold</b> and <i>italic</i> from the old portal.</p>' },
}

/** Formatting from the toolbar writes only allowlisted HTML. */
export const FormatsFromTheToolbar: Story = {
  args: { value: '' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const editor = await canvas.findByRole('textbox', { name: 'Selling points' })
    await userEvent.click(editor)
    // One word: a typed space can be dropped on a slow CI runner, and spacing is not what this
    // story tests.
    await userEvent.keyboard('Upgrade')
    await waitFor(() => expect(args.onChange).toHaveBeenLastCalledWith('<p>Upgrade</p>'))

    // Select the text, then format it: a selection is what the toolbar acts on, whatever the
    // timing of focus moving from the button back to the editor.
    await userEvent.tripleClick(editor)
    await userEvent.click(canvas.getByRole('button', { name: 'Bold' }))
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith('<p><strong>Upgrade</strong></p>'),
    )
    expect(canvas.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(canvas.getByRole('button', { name: 'Bulleted list' }))
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith(
        '<ul><li><p><strong>Upgrade</strong></p></li></ul>',
      ),
    )
  },
}

/** Pasting from another app keeps the words and the structure, never the styling or a script. */
export const PasteKeepsOnlyTheMeaning: Story = {
  args: { value: '' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const editor = await canvas.findByRole('textbox', { name: 'Selling points' })
    await userEvent.click(editor)
    const data = new DataTransfer()
    data.setData(
      'text/html',
      '<p style="color:red;font-size:40px" class="MsoNormal"><span style="font-family:Comic Sans">Big</span> ' +
        '<b>offer</b><script>alert(1)</script><img src="x" onerror="alert(1)"></p>',
    )
    data.setData('text/plain', 'Big offer')
    editor.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith('<p>Big <strong>offer</strong></p>'),
    )
  },
}

/** A link: a bare address gets https://, and an unsafe one is refused with a message. */
export const AddsALink: Story = {
  args: { value: '<p>Visit us</p>' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const editor = await canvas.findByRole('textbox', { name: 'Selling points' })
    await userEvent.tripleClick(editor)

    await userEvent.click(canvas.getByRole('button', { name: 'Link' }))
    const address = await page.findByLabelText('Link address')
    await userEvent.type(address, 'javascript:alert(1)')
    await userEvent.click(page.getByRole('button', { name: 'Apply' }))
    expect(await page.findByRole('alert')).toBeVisible()

    await userEvent.clear(address)
    await userEvent.type(address, 'partner.example')
    await userEvent.click(page.getByRole('button', { name: 'Apply' }))
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith(
        '<p><a rel="noopener noreferrer" href="https://partner.example">Visit us</a></p>',
      ),
    )
  },
}

/** Read-only: the toolbar is off and the text can't be changed. */
export const Disabled: Story = { args: { disabled: true } }

/** With an error, as the form draws it: the red border, and the error read with the field. */
export const Invalid: Story = { args: { 'aria-invalid': true } }
