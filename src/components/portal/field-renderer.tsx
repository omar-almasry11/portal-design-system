'use client'

import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import type { ControllerRenderProps } from 'react-hook-form'
import { get, useFormContext } from 'react-hook-form'

import { checkFor } from '@/lib/forms/field-checks'
import { SOCIAL_PLATFORM_NAMES } from '@/lib/forms/social-links'
import type { FormFieldControl, FormFieldDef } from '@/lib/forms/types'
import type { ImageMutationResult } from '@/lib/forms/types'
import { useEntityFormMedia } from '@/lib/forms/media-context'
import { cn } from '@/lib/utils'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { CountryFlag } from '@/components/portal/country-flag'
import { PaymentMethodIcon } from '@/components/portal/payment-method-icon'
import { DateField } from '@/components/portal/date-field'
import { ImageField } from '@/components/portal/image-field'
import { PendingUploadField } from '@/components/portal/pending-upload-field'
import { TagInput } from '@/components/portal/tag-input'
import { Textarea } from '@/components/ui/textarea'
import { VideoUrlList } from '@/components/portal/video-url-list'

// The editor (Tiptap and ProseMirror) loads only where a form has a rich-text field, in the browser.
const RichTextEditor = dynamic(
  () => import('@/components/portal/rich-text-editor').then((module) => module.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="border-border bg-surface-raised min-h-40 rounded-md border shadow-xs" />
    ),
  },
)

/**
 * Controls that cannot be finished in this app.
 *
 * Both are file-*collection* controls — a gallery of images, a pile of documents — and
 * both are blocked on the same thing: the server has no table, storage, or endpoint for a
 * general media library yet. They render the real dropzone in a disabled state with the
 * reason stated.
 *
 * Note what is *not* here any more: `image`. The single identity images (profile picture,
 * banner) have a real upload path, because they have a column to land in.
 *
 * `richtext` is the Tiptap editor (`rich-text-editor.tsx`), loaded only where a form has one; it
 * writes only the HTML the server's sanitiser keeps (`lib/rich-text/allowlist.ts`).
 */
export const PENDING_CONTROLS: FormFieldControl[] = ['imageGrid', 'documents']

/** What `FieldRenderer` hands an `ImageField`, once the form's media context is applied. */
type ImageHandlers = {
  onUpload?: (file: File) => Promise<ImageMutationResult>
  onRemove?: () => Promise<ImageMutationResult>
}

/**
 * The single place a field's declared `control` becomes a widget.
 *
 * Keeping this switch as the only mapping is what lets the registry stay pure data:
 * a new field is a data entry, never a component change. Mirrors the closed-union +
 * one-switch shape of `ContentBlockRenderer`, the codebase's established registry idiom.
 *
 * `name` defaults to `field.key`. Repeatable sections pass a path
 * (`partner_contacts.0.first_name`) so the same renderer serves array items.
 */
export function FieldRenderer({ field, name }: { field: FormFieldDef; name?: string }) {
  const form = useFormContext<Record<string, unknown>>()
  const media = useEntityFormMedia()
  const tErrors = useTranslations('Primitives.fieldErrors')
  const tPrimitives = useTranslations('Primitives')
  const path = name ?? field.key

  // The check for a phone, email or link field (`lib/forms/field-checks.ts`), as the server checks
  // it, run when the user leaves the field (`EntityForm`'s `mode: 'onBlur'`). A value that has
  // not changed since the form loaded is not checked, as on the server: an old value never blocks
  // a save the user did not touch it for.
  const check = field.disabled ? undefined : checkFor(field)
  const rules = check && {
    validate: (value: unknown) => {
      if (typeof value !== 'string' || value === get(form.formState.defaultValues, path))
        return true
      const code = check(value)
      if (!code) return true
      // A social message names the platform: "This is not a link to Instagram…".
      return code === 'invalid_social_link' || code === 'wrong_social_platform'
        ? tErrors(code, { platform: socialPlatformName(field) })
        : tErrors(code)
    },
  }

  // A social field shows what it takes ("@yourname or instagram.com/yourname") unless the form
  // gives its own placeholder.
  const shown =
    field.control === 'social' && !field.placeholder && field.socialPlatform
      ? { ...field, placeholder: tPrimitives(`socialPlaceholder.${socialPlaceholderKey(field)}`) }
      : field

  // The button-based pickers (select, date) are named by `aria-label`, not by the visible
  // label, and `aria-required` is not supported on a button, so a required one says so in its
  // name. Native inputs carry `required` instead.
  const pickerLabel = field.required
    ? tPrimitives('requiredField', { label: field.label })
    : field.label

  const { uploadImage, removeImage } = media

  /**
   * `resetField`, not `setValue`: by the time these resolve, the server has already stored
   * the value, so it is the field's new *baseline* rather than an unsaved edit.
   * `setValue` would leave the form dirty — lighting up Save and arming the
   * unsaved-changes guard over a change that is already persisted.
   */
  const imageHandlers: ImageHandlers = {
    onUpload: uploadImage
      ? async (file) => {
          const result = await uploadImage(field.key, file)
          if (result.ok) form.resetField(path, { defaultValue: result.url })
          return result
        }
      : undefined,
    onRemove: removeImage
      ? async () => {
          const result = await removeImage(field.key)
          if (result.ok) form.resetField(path, { defaultValue: result.url })
          return result
        }
      : undefined,
  }

  return (
    <FormField
      control={form.control}
      name={path}
      rules={rules}
      render={({ field: controller }) => (
        <FormItem className={cn(field.fillHeight && 'flex h-full min-h-0 flex-col')}>
          <FormLabel required={field.required}>{field.label}</FormLabel>
          <FormControl className={cn(field.fillHeight && 'flex min-h-0 flex-1 flex-col')}>
            {renderControl(
              shown,
              {
                ...controller,
                // Editing a field hides its message, the instant check's or the server's, so it
                // never nags while the user types; leaving the field checks it again.
                onChange: (...args: unknown[]) => {
                  if (form.getFieldState(path).error) form.clearErrors(path)
                  ;(controller.onChange as (...values: unknown[]) => void)(...args)
                },
              },
              imageHandlers,
              pickerLabel,
            )}
          </FormControl>
          {field.help && <FormDescription>{field.help}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/**
 * Turn a field's declared `optionIcon` into the renderer `Combobox` wants.
 *
 * The registry stays plain data — it names the *kind* of adornment, and the mapping to a
 * component lives here, next to the control switch it belongs with.
 */
function renderCountryFlag(value: string) {
  return <CountryFlag name={value} />
}

function renderPaymentMethodIcon(value: string) {
  return <PaymentMethodIcon method={value} />
}

const OPTION_ICONS = {
  'country-flag': renderCountryFlag,
  'payment-method': renderPaymentMethodIcon,
} as const

function optionIconFor(field: FormFieldDef) {
  return field.optionIcon ? OPTION_ICONS[field.optionIcon] : undefined
}

function renderControl(
  field: FormFieldDef,
  controller: ControllerRenderProps<Record<string, unknown>>,
  imageHandlers: ImageHandlers,
  pickerLabel: string,
) {
  if (PENDING_CONTROLS.includes(field.control)) {
    return <PendingControlPlaceholder control={field.control} />
  }

  switch (field.control) {
    case 'richtext':
      // Stored as HTML that the server sanitises on every save; the editor can only write what that
      // allowlist keeps (`rich-text-editor.tsx`). Loaded on its own, so pages without one skip it.
      return (
        <RichTextEditor
          value={String(controller.value ?? '')}
          onChange={controller.onChange}
          onBlur={controller.onBlur}
          preset={field.richTextPreset}
          disabled={field.disabled}
          fillHeight={field.fillHeight}
          aria-label={pickerLabel}
          aria-required={field.required || undefined}
        />
      )

    case 'textarea':
      return (
        <Textarea
          {...controller}
          value={String(controller.value ?? '')}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
          maxLength={field.maxLength}
          className={cn(field.fillHeight && 'field-sizing-fixed h-full min-h-0 flex-1 resize-none')}
        />
      )

    case 'image':
      return (
        <ImageField
          value={String(controller.value ?? '')}
          onChange={controller.onChange}
          onBlur={controller.onBlur}
          label={field.label}
          shape={field.imageShape}
          disabled={field.disabled}
          onUpload={imageHandlers.onUpload}
          onRemove={imageHandlers.onRemove}
          allowUrl={!field.imageUploadOnly}
        />
      )

    case 'videoUrls':
      return (
        <VideoUrlList
          value={Array.isArray(controller.value) ? (controller.value as string[]) : []}
          onChange={controller.onChange}
          disabled={field.disabled}
        />
      )

    case 'date':
      return (
        <DateField
          value={String(controller.value ?? '')}
          onChange={controller.onChange}
          onBlur={controller.onBlur}
          disabled={field.disabled}
          placeholder={field.placeholder}
          aria-label={pickerLabel}
        />
      )

    case 'select':
      return (
        <Combobox
          options={field.options ?? []}
          value={String(controller.value ?? '')}
          onChange={controller.onChange}
          disabled={field.disabled}
          placeholder={field.placeholder}
          aria-label={pickerLabel}
          optionIcon={optionIconFor(field)}
        />
      )

    case 'multiselect':
      return (
        <Combobox
          multiple
          options={field.options ?? []}
          value={Array.isArray(controller.value) ? (controller.value as string[]) : []}
          onChange={controller.onChange}
          disabled={field.disabled}
          placeholder={field.placeholder}
          aria-label={pickerLabel}
          optionIcon={optionIconFor(field)}
        />
      )

    case 'social':
      // A handle or a link (`lib/forms/social-links.ts`): a text box, so the browser never refuses
      // "@yourname" as an invalid URL, with a link keyboard and no autocorrect on a phone.
      return (
        <Input
          {...controller}
          value={String(controller.value ?? '')}
          type="text"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
          maxLength={field.maxLength}
        />
      )

    case 'number':
      // A count: whole numbers from 0, with a number keyboard on a phone. The value stays the
      // typed text; the save that sends it makes it a number.
      return (
        <Input
          {...controller}
          value={String(controller.value ?? '')}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
        />
      )

    case 'tags':
      return (
        <TagInput
          value={Array.isArray(controller.value) ? (controller.value as string[]) : []}
          onChange={controller.onChange}
          disabled={field.disabled}
          aria-label={field.label}
        />
      )

    default:
      return (
        <Input
          {...controller}
          value={String(controller.value ?? '')}
          type={inputType(field.control)}
          placeholder={field.placeholder}
          required={field.required}
          disabled={field.disabled}
          maxLength={field.maxLength}
        />
      )
  }
}

/** The platform a social field holds, as its messages name it. */
function socialPlatformName(field: FormFieldDef): string {
  return field.socialPlatform ? SOCIAL_PLATFORM_NAMES[field.socialPlatform] : field.label
}

/** The placeholder a social field shows: LinkedIn's depends on what a bare name becomes. */
function socialPlaceholderKey(field: FormFieldDef) {
  if (field.socialPlatform === 'linkedin') {
    return field.linkedinKind === 'in' ? 'linkedinPerson' : 'linkedinCompany'
  }
  return field.socialPlatform ?? 'instagram'
}

/** Typed inputs give mobile keyboards and native validation something to work with. */
function inputType(control: FormFieldControl) {
  switch (control) {
    case 'email':
      return 'email'
    case 'url':
      return 'url'
    case 'phone':
      return 'tel'
    default:
      return 'text'
  }
}

/**
 * The real dropzone, inert, naming what it waits on — rather than an unexplained
 * dashed box. See `PENDING_CONTROLS` above for why only file collections land here.
 */
function PendingControlPlaceholder({ control }: { control: FormFieldControl }) {
  return control === 'documents' ? (
    <PendingUploadField
      accept=".pdf,.doc,.docx"
      hint="PDF or Word document"
      note="Document uploads switch on once the server can store an attachment. Until then, share files with your account contact."
    />
  ) : (
    <PendingUploadField
      accept="image/*"
      hint="JPG or PNG"
      note="An image library switches on once the server can store a set of images. Your profile picture and banner can be uploaded today, in Profile Details."
    />
  )
}
