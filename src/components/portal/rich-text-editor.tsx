'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Toggle } from '@/components/ui/toggle'
import { RICH_TEXT_LINK_REL, RICH_TEXT_URL_SCHEMES } from '@/lib/rich-text/allowlist'
import { cn } from '@/lib/utils'

/**
 * Which formatting a field offers. `basic` (bold, italic, lists, links) suits a short field such as
 * selling points; `full` adds two heading levels, for an About text. Both read the same stored
 * HTML, so a heading already in a basic field is kept, just not offered.
 */
export type RichTextPreset = 'basic' | 'full'

const SAFE_LINK = new RegExp(`^(?:${RICH_TEXT_URL_SCHEMES.join('|')}):`, 'i')

/**
 * A typed link address as one the server keeps (`RICH_TEXT_URL_SCHEMES`): an email address becomes
 * `mailto:`, a bare address gets `https://`. `null` for anything else (`javascript:`, `ftp:`, a space).
 */
export function toLinkAddress(typed: string): string | null {
  const text = typed.trim()
  if (!text || /\s/.test(text)) return null
  if (SAFE_LINK.test(text)) return text
  if (/^[^@/:]+@[^@/:]+\.[^@/:]+$/.test(text)) return `mailto:${text}`
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return null
  return /^[^/]+\.[^/]+/.test(text) ? `https://${text}` : null
}

/** The editor's document as the field's value: "" when it holds no text. */
function valueOf(editor: Editor): string {
  return editor.isEmpty ? '' : editor.getHTML()
}

/**
 * The rich-text control of every edit form (`FieldRenderer`'s `richtext`): a small toolbar over an
 * editing area, built on Tiptap. Its document can only hold what the toolbar offers, so text pasted
 * from Word, Google Docs or a web page keeps its words, paragraphs, lists, bold, italic and links,
 * and loses its fonts, colours, sizes, classes, images and scripts. The value is HTML within the
 * allowlist the server sanitises against on every save (`lib/rich-text/allowlist.ts`), so stored
 * content loads as it is; the server stays the check that decides.
 *
 * Accessible as a labelled, multi-line text box: `FormControl`'s `id`, `aria-describedby` and
 * `aria-invalid` go on the editing area itself, so the field's label, help and error belong to it,
 * and a link in the error summary puts the cursor in it (`data-field-focus`). The toolbar buttons
 * say whether they are on (`aria-pressed`); the usual shortcuts work (⌘B, ⌘I, ⌘⇧7, ⌘⇧8).
 */
export function RichTextEditor({
  value,
  onChange,
  onBlur,
  preset = 'basic',
  disabled = false,
  fillHeight = false,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  'aria-label': ariaLabel,
  'aria-required': required,
  className,
  ...rest
}: {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  preset?: RichTextPreset
  disabled?: boolean
  fillHeight?: boolean
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-label'?: string
  'aria-required'?: boolean
  className?: string
}) {
  const t = useTranslations('Primitives.richText')
  // The last value this editor reported, so a change from outside (the form resetting after a
  // save) is loaded, and the editor's own change is not loaded back over the cursor.
  const reported = useRef(value)

  const attributes = {
    role: 'textbox',
    'aria-multiline': 'true',
    ...(id ? { id } : {}),
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
    ...(required ? { 'aria-required': 'true' } : {}),
    ...(invalid === true || invalid === 'true' ? { 'aria-invalid': 'true' } : {}),
    'data-field-focus': '',
    class: cn('prose text-copy-16 max-w-none px-3 py-2 outline-none', 'min-h-32'),
  }

  const editor = useEditor({
    // Rendered in the browser only: the server never builds an editor.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        // Off: none of these are in the allowlist the server keeps.
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        dropcursor: false,
        trailingNode: false,
        // Every level the allowlist keeps, so stored h4 to h6 load as headings; the toolbar offers
        // two (the full preset).
        heading: { levels: [2, 3, 4, 5, 6] },
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
          defaultProtocol: 'https',
          protocols: ['mailto', 'tel'],
          // The attributes the server stores: no `target`, its own `rel`.
          HTMLAttributes: { rel: RICH_TEXT_LINK_REL, target: null },
          isAllowedUri: (url) => SAFE_LINK.test(url),
        },
      }),
    ],
    content: value,
    editable: !disabled,
    editorProps: { attributes },
    onUpdate: ({ editor }) => {
      reported.current = valueOf(editor)
      onChange(reported.current)
    },
    onBlur: () => onBlur?.(),
  })

  // The label, help, error and disabled state follow the field as they change.
  const attributesKey = JSON.stringify(attributes)
  useEffect(() => {
    if (!editor) return
    editor.setOptions({ editorProps: { attributes: JSON.parse(attributesKey) } })
  }, [editor, attributesKey])
  useEffect(() => {
    editor?.setEditable(!disabled, false)
  }, [editor, disabled])
  useEffect(() => {
    if (!editor || value === reported.current) return
    reported.current = value
    editor.commands.setContent(value, { emitUpdate: false })
  }, [editor, value])

  const state = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive('bold'),
            italic: editor.isActive('italic'),
            heading2: editor.isActive('heading', { level: 2 }),
            heading3: editor.isActive('heading', { level: 3 }),
            bulletList: editor.isActive('bulletList'),
            orderedList: editor.isActive('orderedList'),
            link: editor.isActive('link'),
            href: (editor.getAttributes('link').href as string | undefined) ?? '',
          }
        : null,
  })

  const toolbarDisabled = disabled || !editor
  const run = (command: (editor: Editor) => void) => () => {
    if (editor) command(editor)
  }

  return (
    <div
      {...rest}
      data-invalid={invalid === true || invalid === 'true' ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      className={cn(
        'border-border bg-surface-raised text-foreground rounded-md border shadow-xs transition-[border-color,box-shadow] motion-reduce:transition-none',
        'focus-within:border-focus-ring focus-within:ring-focus-ring focus-within:ring-offset-surface-canvas focus-within:ring-2 focus-within:ring-offset-2',
        'data-[invalid=true]:border-destructive-border data-[invalid=true]:focus-within:border-destructive-border',
        'data-[disabled=true]:bg-surface-disabled data-[disabled=true]:text-foreground-disabled',
        fillHeight && 'flex h-full min-h-0 flex-col',
        className,
      )}
    >
      <div
        role="toolbar"
        aria-label={t('toolbar')}
        aria-controls={id}
        className="border-border flex flex-wrap items-center gap-1 border-b p-1"
      >
        <Toggle
          size="sm"
          aria-label={t('bold')}
          pressed={state?.bold ?? false}
          onPressedChange={run((e) => e.chain().focus().toggleBold().run())}
          disabled={toolbarDisabled}
        >
          <Bold aria-hidden="true" />
        </Toggle>
        <Toggle
          size="sm"
          aria-label={t('italic')}
          pressed={state?.italic ?? false}
          onPressedChange={run((e) => e.chain().focus().toggleItalic().run())}
          disabled={toolbarDisabled}
        >
          <Italic aria-hidden="true" />
        </Toggle>
        {preset === 'full' && (
          <>
            <Toggle
              size="sm"
              aria-label={t('heading2')}
              pressed={state?.heading2 ?? false}
              onPressedChange={run((e) => e.chain().focus().toggleHeading({ level: 2 }).run())}
              disabled={toolbarDisabled}
            >
              <Heading2 aria-hidden="true" />
            </Toggle>
            <Toggle
              size="sm"
              aria-label={t('heading3')}
              pressed={state?.heading3 ?? false}
              onPressedChange={run((e) => e.chain().focus().toggleHeading({ level: 3 }).run())}
              disabled={toolbarDisabled}
            >
              <Heading3 aria-hidden="true" />
            </Toggle>
          </>
        )}
        <Toggle
          size="sm"
          aria-label={t('bulletList')}
          pressed={state?.bulletList ?? false}
          onPressedChange={run((e) => e.chain().focus().toggleBulletList().run())}
          disabled={toolbarDisabled}
        >
          <List aria-hidden="true" />
        </Toggle>
        <Toggle
          size="sm"
          aria-label={t('orderedList')}
          pressed={state?.orderedList ?? false}
          onPressedChange={run((e) => e.chain().focus().toggleOrderedList().run())}
          disabled={toolbarDisabled}
        >
          <ListOrdered aria-hidden="true" />
        </Toggle>
        <LinkControl
          editor={editor}
          active={state?.link ?? false}
          href={state?.href ?? ''}
          disabled={toolbarDisabled}
        />
      </div>
      {/* Long text scrolls inside the editor, as a text box does, so the field never outgrows its row. */}
      <EditorContent
        editor={editor}
        className={cn('max-h-96 overflow-y-auto', fillHeight && 'min-h-0 flex-1')}
      />
    </div>
  )
}

/** Add, change or remove the link on the selected text, in a small popover. */
function LinkControl({
  editor,
  active,
  href,
  disabled,
}: {
  editor: Editor | null
  active: boolean
  href: string
  disabled: boolean
}) {
  const t = useTranslations('Primitives.richText')
  const inputId = useId()
  const errorId = useId()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [error, setError] = useState(false)

  const apply = (event: FormEvent) => {
    // Not the edit form's own submit: this popover is inside it.
    event.preventDefault()
    event.stopPropagation()
    const address = toLinkAddress(typed)
    if (!address) {
      setError(true)
      return
    }
    editor?.chain().focus().extendMarkRange('link').setLink({ href: address }).run()
    setOpen(false)
  }

  const remove = () => {
    editor?.chain().focus().extendMarkRange('link').unsetLink().run()
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) {
          setTyped(href)
          setError(false)
        }
      }}
    >
      <PopoverTrigger asChild>
        <Toggle size="sm" aria-label={t('link')} pressed={active} disabled={disabled}>
          <Link2 aria-hidden="true" />
        </Toggle>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        {/* A div, not a nested <form>: the editor sits inside the edit form. */}
        <div
          className="grid gap-2"
          onKeyDown={(event) => {
            if (event.key === 'Enter') apply(event)
          }}
        >
          <label htmlFor={inputId} className="text-label-14">
            {t('linkAddress')}
          </label>
          <Input
            id={inputId}
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value)
              setError(false)
            }}
            placeholder={t('linkPlaceholder')}
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={error || undefined}
            aria-describedby={error ? errorId : undefined}
          />
          {error && (
            <p id={errorId} role="alert" className="text-destructive-strong text-copy-14">
              {t('invalidLink')}
            </p>
          )}
          <div className="flex justify-end gap-2">
            {active && (
              <Button type="button" variant="ghost" size="sm" onClick={remove}>
                {t('removeLink')}
              </Button>
            )}
            <Button type="button" size="sm" onClick={apply}>
              {t('applyLink')}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
