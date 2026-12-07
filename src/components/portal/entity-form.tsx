'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useForm, useWatch, type FieldErrors } from 'react-hook-form'

import type { IconNode } from '@/lib/icons/lucide-icon-data'
import type {
  EntityFormSubmitResult,
  FieldErrorPayload,
  FormFieldDef,
  FormSectionDef,
} from '@/lib/forms/types'
import { deriveRailSections, groupFieldsBySection } from '@/lib/forms/derive-rail-sections'
import {
  flattenFieldErrors,
  goToField,
  placeByFormConfig,
  resolveErrorSummary,
  type ErrorSummaryGroup,
  type FlatFieldError,
  type ResolvedErrorSummary,
} from '@/lib/forms/error-summary'
import { EntityFormMediaProvider, type EntityFormMedia } from '@/lib/forms/media-context'
import { SOCIAL_PLATFORM_NAMES } from '@/lib/forms/social-links'
import { useActiveSection } from '@/lib/forms/use-active-section'
import { useFormStickyOffset } from '@/lib/forms/use-form-sticky-offset'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'
import { Form } from '@/components/ui/form'
import { RequiredMarker } from '@/components/ui/label'
import { FieldRenderer } from './field-renderer'
import { FormActionBar } from './form-action-bar'
import { FormErrorSummary } from './form-error-summary'
import { SectionCard } from './section-card'
import { FormSectionRail } from './form-section-rail'
import { RepeatableSection, type RepeatableSectionHandlers } from './repeatable-section'
import { UnsavedChangesGuard } from './unsaved-changes-guard'

const SAVE_SUCCESS_FEEDBACK_MS = 1500

export type EntityFormProps<TSection extends string> = {
  title: string
  description?: ReactNode
  backHref: string
  sections: FormSectionDef<TSection>[]
  fields: FormFieldDef<TSection>[]
  defaultValues: Record<string, unknown>
  onSubmit: (values: Record<string, unknown>) => Promise<EntityFormSubmitResult>
  onCancel?: () => void
  /** Called after a successful save, once the form has been reset pristine. */
  onSuccess?: () => void
  /**
   * Bespoke section bodies. For a `custom` section the node replaces the field list;
   * for a `fields` section it is appended after the fields.
   */
  customBodies?: Partial<Record<TSection, ReactNode>>
  /** Lucide icon data for the sticky section rail, keyed by section id. */
  sectionRailIcons?: Partial<Record<TSection, IconNode>>
  /**
   * Upload/remove handlers this entity's fields may use, keyed by field key.
   *
   * Optional and entity-agnostic: this shell knows nothing about profile pictures, so
   * the caller — which does — maps a field key to an endpoint. Omitted, image fields
   * still edit by URL and say that uploading is unavailable.
   */
  media?: EntityFormMedia
  /**
   * Where a server field error belongs when its name is not one of `fields`' keys: the form path
   * of a control a custom section body renders (`testimonials[1].writer` →
   * `testimonials.1.writer`). Returning `undefined` leaves the message for the summary.
   */
  errorPath?: (field: string) => string | undefined
  /**
   * Behaviour for `repeatable` sections, keyed by section id: a confirmation before an item is
   * removed, and what removing it does on the server. See `RepeatableSection`. A repeatable
   * section is rendered only when it has an entry here (`{}` for none), so a form whose save does
   * not send a list yet keeps its placeholder.
   */
  repeatableHandlers?: Partial<Record<TSection, RepeatableSectionHandlers>>
  submitLabel?: string
  cancelLabel?: string
  backLabel?: string
}

/**
 * The shared record-editing shell.
 *
 * Reads a section + field configuration rather than hardcoding a layout, so partner
 * edit, marketing asset edit, offer edit, and admin user edit all compose the same
 * component instead of forking a bespoke form each.
 *
 * One form instance and one Save: the whole record commits at once.
 *
 * **Feedback contract.** This shell owns *failure* feedback: it maps 422 field errors onto
 * their controls, renders the error summary, and moves focus to it. The caller owns
 * *success* confirmation via `onSuccess` — a toast, a redirect, a revalidate — because
 * only the caller knows what a successful save should do next. The asymmetry is
 * deliberate: failure handling must not be forgettable, success handling must not be
 * guessed at.
 *
 * **When a save fails** (a field this form checks, or the server's 422), every edit form shows the
 * same three things, so the user can always find what to fix:
 * - the error summary at the top (`FormErrorSummary`), which lists each card with a problem as a
 *   link to the card, and under it each field as a link that scrolls to the field and focuses it;
 * - each of those cards outlined in red, with "N fields need attention" under its title;
 * - each field in red, with its message and an icon.
 * Fixing a field takes it off the summary and the card's count straight away; when nothing is
 * left, the summary goes. Where an error is drawn is read from the page (`lib/forms/error-summary.ts`:
 * `data-field-path` on every `FormItem`, the card is the `<section id>` around it), so a custom
 * section body is covered without a second list of fields.
 */
export function EntityForm<TSection extends string>({
  title,
  description,
  backHref,
  sections,
  fields,
  defaultValues,
  onSubmit,
  onCancel,
  onSuccess,
  customBodies,
  sectionRailIcons,
  media,
  errorPath,
  repeatableHandlers,
  submitLabel,
  cancelLabel,
  backLabel,
}: EntityFormProps<TSection>) {
  // Parameterized with the same `Record<string, unknown>` shape `FieldRenderer`'s
  // `useFormContext` expects — an unparameterized `useForm()` defaults `TFieldValues`
  // to `FieldValues` (`Record<string, any>`), which would silently void the typing
  // below (`setError`'s path, `watch()`'s values) back to `any`.
  const router = useRouter()
  // A field is checked only when the user leaves it, never while they type (`FieldRenderer`
  // hides a field's message as soon as they edit it again); Save checks every field, and
  // the server checks again.
  const form = useForm<Record<string, unknown>>({
    defaultValues,
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    // A failed save moves focus to the error summary, which links to every field; jumping to the
    // first field instead would skip the list of what else needs fixing.
    shouldFocusError: false,
  })
  const tErrors = useTranslations('Primitives.fieldErrors')
  const tPrimitives = useTranslations('Primitives')
  const tSummary = useTranslations('Primitives.errorSummary')
  const [failure, setFailure] = useState<SaveFailure | null>(null)
  const [focusRequest, setFocusRequest] = useState(0)
  const [saveSucceeded, setSaveSucceeded] = useState(false)
  const guardEnabled = form.formState.isDirty && !form.formState.isSubmitting
  const summaryRef = useRef<HTMLDivElement | null>(null)
  const formRef = useRef<HTMLFormElement | null>(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const actionBarRef = useRef<HTMLDivElement | null>(null)
  const sectionIds = sections.map((section) => section.id)
  const stickyOffsetPx = useFormStickyOffset(actionBarRef)
  const activeId = useActiveSection(sectionIds, stickyOffsetPx)

  // `useWatch` rather than `form.watch()`: the latter is a plain function handed back
  // by `useForm()`, which the React Compiler can't safely memoize (it can't tell the
  // subscription is hook-shaped) and skips optimizing the component entirely.
  // `useWatch` is itself a hook, so the compiler tracks it like any other.
  const values = useWatch({ control: form.control })

  // The summary as placed when the save failed, kept to the errors the form still has: fixing a
  // field takes it off at once, and a field that is wrong again when the user leaves it comes back.
  const currentErrors = flattenFieldErrors(form.formState.errors)
  const groups = failure ? stillFailing(failure.placed.groups, currentErrors) : []
  const errorCountBySection = new Map(groups.map((group) => [group.sectionId, group.items.length]))
  const fieldErrorCount = groups.reduce((count, group) => count + group.items.length, 0)
  // An error listed as text goes too once its field is fixed; the server's messages with no
  // field stay until the next save.
  const stillCurrent = new Set(currentErrors.map((error) => error.path))
  const notices = failure
    ? [
        ...failure.placed.unplaced
          .filter((error) => stillCurrent.has(error.path))
          .map(unplacedNotice),
        ...failure.messages,
      ]
    : []
  // A failure about fields goes once every field is fixed; one with no field to fix (the server
  // could not be reached, or refused the save as a whole) stays until the next save.
  const showSummary =
    failure !== null && (failure.kind !== 'fields' || fieldErrorCount > 0 || notices.length > 0)

  const railSections = deriveRailSections(
    sections,
    fields,
    values,
    Object.keys(form.formState.errors),
    sectionRailIcons,
    new Set(errorCountBySection.keys()),
  )
  // One grouping for both the rail state above and the section bodies below, so the
  // "which fields belong to this section" rule has a single definition.
  const fieldsBySection = groupFieldsBySection(fields)
  // The key that explains the asterisk, shown only on a form that has a required field.
  const hasRequiredField = fields.some((field) => field.required)

  // Focus the summary in an effect rather than straight after the failure is set: it is only
  // mounted once there is something to show, so at that point the ref is still null. Without
  // this a member who clicks Save at the bottom of a twelve-section form sees no visible change
  // at all — `role="alert"` serves only screen readers.
  // Scrolled to its top, not just focused: focus alone scrolls only as far as the edge of the
  // window, which leaves the summary's title under the sticky action bar.
  useEffect(() => {
    const summaryElement = summaryRef.current
    if (focusRequest === 0 || !summaryElement) return
    summaryElement.focus({ preventScroll: true })
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    summaryElement.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [focusRequest])

  /**
   * Where each error is drawn, read from the page as it is now; an error the page cannot place
   * falls back to its field's card in the form's setup, so a field this form lists always gets its
   * card and its link.
   */
  const place = (errors: FlatFieldError[]): ResolvedErrorSummary =>
    placeByFormConfig(
      formRef.current
        ? resolveErrorSummary(formRef.current, errors)
        : { groups: [], unplaced: errors },
      sections,
      fields,
    )

  const fail = (next: SaveFailure) => {
    setFailure(next)
    setFocusRequest((count) => count + 1)
  }

  // The field, or its card when the field cannot be found on the page.
  const goTo = (path: string, sectionId: string) => {
    const root = formRef.current
    if (root && !goToField(root, path, !prefersReducedMotion)) {
      goToField(root, sectionId, !prefersReducedMotion)
    }
  }

  useEffect(() => {
    if (!saveSucceeded) return

    const timer = setTimeout(() => setSaveSucceeded(false), SAVE_SUCCESS_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [saveSucceeded])

  // A field this form checks (a phone, email or link) is wrong: nothing is sent, and the summary
  // lists what to fix, exactly as for the server's answer.
  const handleInvalid = (errors: FieldErrors<Record<string, unknown>>) => {
    setSaveSucceeded(false)
    const placed = place(flattenFieldErrors(errors))
    fail({ kind: 'fields', placed, messages: [] })
  }

  const save = async (submitted: Record<string, unknown>) => {
    setFailure(null)
    setSaveSucceeded(false)

    let result: EntityFormSubmitResult
    try {
      result = await onSubmit(submitted)
    } catch {
      // A rejected submit must still surface. Without this the member sees no banner and
      // no field highlight, and a failed save is indistinguishable from a successful one.
      fail({ kind: 'unreachable', placed: { groups: [], unplaced: [] }, messages: [] })
      return
    }

    if (result.ok) {
      // The server's version when the action returns one (new rows come back with their ids).
      form.reset(result.values ?? submitted)
      setSaveSucceeded(true)
      onSuccess?.()
      return
    }

    const known = new Set(fields.map((field) => field.key))
    const fieldByKey = new Map(fields.map((field) => [field.key, field]))
    const unmatched: string[] = []
    const onFields: FlatFieldError[] = []

    // Map a 422's field errors onto the offending controls rather than showing a
    // generic banner.
    for (const error of result.errors ?? []) {
      const path = known.has(error.field) ? error.field : errorPath?.(error.field)
      const message = fieldErrorMessage(error, fieldByKey.get(error.field), (code, platform) =>
        code === 'invalid_social_link' || code === 'wrong_social_platform'
          ? tErrors(code, { platform })
          : tErrors(code),
      )
      if (path) {
        form.setError(path, { type: 'server', message })
        onFields.push({ path, message })
      } else {
        // No rendered control owns this field — a placeholder section, or a
        // key mismatch — so the message would otherwise vanish. Surface it verbatim.
        unmatched.push(message)
      }
    }

    const placed = place(onFields)
    fail({ kind: onFields.length > 0 ? 'fields' : 'refused', placed, messages: unmatched })
  }

  return (
    <UnsavedChangesGuard enabled={guardEnabled}>
      {(requestLeave) => (
        <Form {...form}>
          <EntityFormMediaProvider value={media ?? {}}>
            <form
              ref={formRef}
              // Built per submit, not during render: `save` and `handleInvalid` read the form's
              // element through a ref, which only an event handler may do.
              onSubmit={(event) => form.handleSubmit(save, handleInvalid)(event)}
              noValidate
              // The error summary, and a field it jumps to, land a little below the portal header
              // and the sticky action bar, as a section does.
              className="[&_:is([data-field-path],[data-slot=form-error-summary])]:scroll-mt-[calc(var(--form-sticky-offset,9rem)+1rem)]"
              style={{ ['--form-sticky-offset' as string]: `${stickyOffsetPx}px` }}
            >
              <FormActionBar
                ref={actionBarRef}
                title={title}
                description={description}
                backHref={backHref}
                isDirty={form.formState.isDirty}
                isSubmitting={form.formState.isSubmitting}
                isSaveSuccessful={saveSucceeded}
                onBack={() =>
                  requestLeave(() => {
                    if (onCancel) onCancel()
                    else router.push(backHref)
                  })
                }
                onCancel={() =>
                  requestLeave(() => {
                    if (onCancel) onCancel()
                    else router.push(backHref)
                  })
                }
                submitLabel={submitLabel}
                cancelLabel={cancelLabel}
                backLabel={backLabel}
              />

              <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)]">
                <FormSectionRail
                  sections={railSections}
                  activeId={activeId}
                  stickyTopPx={stickyOffsetPx}
                />

                <div className="min-w-0 space-y-4">
                  {showSummary && failure && (
                    <FormErrorSummary
                      ref={summaryRef}
                      title={
                        failure.kind === 'unreachable' ? tSummary('unreachable') : tSummary('title')
                      }
                      intro={
                        fieldErrorCount > 0
                          ? tSummary('intro', { count: fieldErrorCount })
                          : undefined
                      }
                      groups={groups}
                      notices={notices}
                      onSelectField={goTo}
                    />
                  )}

                  {hasRequiredField && (
                    <p className="text-muted-foreground text-copy-14">
                      <RequiredMarker /> {tPrimitives('requiredLegend')}
                    </p>
                  )}

                  {sections.map((section) => (
                    <SectionCard
                      key={section.id}
                      id={section.id}
                      // Anchor jumps land below the portal header and the sticky action bar, whose
                      // measured height is `--form-sticky-offset`.
                      className="scroll-mt-[var(--form-sticky-offset,9rem)]"
                      title={section.title}
                      description={section.description}
                      error={
                        errorCountBySection.get(section.id)
                          ? tSummary('cardNote', { count: errorCountBySection.get(section.id)! })
                          : undefined
                      }
                    >
                      <SectionBody
                        section={section}
                        fields={fieldsBySection.get(section.id) ?? []}
                        customBody={customBodies?.[section.id]}
                        repeatableHandlers={repeatableHandlers?.[section.id]}
                      />
                    </SectionCard>
                  ))}
                </div>
              </div>
            </form>
          </EntityFormMediaProvider>
        </Form>
      )}
    </UnsavedChangesGuard>
  )
}

function SectionBody<TSection extends string>({
  section,
  fields,
  customBody,
  repeatableHandlers,
}: {
  section: FormSectionDef<TSection>
  fields: FormFieldDef<TSection>[]
  customBody?: ReactNode
  repeatableHandlers?: RepeatableSectionHandlers
}) {
  if (section.kind === 'custom') {
    return <>{customBody ?? <PendingSectionBody label="Section body" />}</>
  }

  if (section.kind === 'repeatable') {
    // Opt-in: a repeatable section renders its items only when the form's owner passes handlers
    // for it (`{}` is enough), because only the owner knows that its save sends the list. The
    // partner editor's repeatable sections stay placeholders until that editor's save does.
    if (!section.repeatable || section.repeatable.itemFields.length === 0 || !repeatableHandlers) {
      return <PendingSectionBody label={section.repeatable?.addLabel ?? 'Repeatable items'} />
    }
    // A repeatable section may also carry flat fields of its own, rendered after its items: the
    // partner Commission Structure is a table of rows followed by one rich-text details field.
    return (
      <div className="space-y-6">
        <RepeatableSection section={section} handlers={repeatableHandlers} />
        {fields.length > 0 && <FieldGrid fields={fields} />}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <FieldGrid fields={fields} />
      {/*
        Appended, not substituted: a section can be a normal field list *and* carry one
        thing the registry has no column for. Media is exactly that — a real
        `media_videos` field plus an image library the server cannot store yet.
      */}
      {customBody}
    </div>
  )
}

function FieldGrid<TSection extends string>({ fields }: { fields: FormFieldDef<TSection>[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {fields.map((field) => (
        <div
          key={field.key}
          className={cn(fieldGridClass(field), field.fillHeight && 'flex h-full min-h-0 flex-col')}
        >
          <FieldRenderer field={field} />
        </div>
      ))}
    </div>
  )
}

function fieldGridClass(field: FormFieldDef) {
  const span =
    field.colSpan ??
    (field.control === 'richtext' ||
    field.control === 'textarea' ||
    field.control === 'videoUrls' ||
    (field.control === 'image' && field.imageShape === 'banner')
      ? 2
      : 1)

  return span === 2 ? 'sm:col-span-2' : undefined
}

function PendingSectionBody({ label }: { label: string }) {
  return (
    <div className="text-muted-foreground text-copy-14 rounded-md border border-dashed p-4">
      {label} is coming soon.
    </div>
  )
}

/**
 * A failed save: what kind, where each error was placed when it failed, and the server's messages
 * with no field on this form.
 */
type SaveFailure = {
  kind: 'fields' | 'refused' | 'unreachable'
  placed: ResolvedErrorSummary
  messages: string[]
}

/** The groups as placed, keeping only the errors the form still has, with their current message. */
function stillFailing(groups: ErrorSummaryGroup[], current: FlatFieldError[]): ErrorSummaryGroup[] {
  const messages = new Map(current.map((error) => [error.path, error.message]))
  return groups
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => messages.has(item.path))
        .map((item) => ({ ...item, message: messages.get(item.path) ?? item.message })),
    }))
    .filter((group) => group.items.length > 0)
}

/** An error drawn nowhere on the page, as text. */
function unplacedNotice(error: FlatFieldError) {
  return error.message || error.path
}

/** The codes whose message the catalogue holds (`Primitives.fieldErrors`). */
const CATALOGUED_CODES = [
  'required',
  'invalid_phone',
  'invalid_email',
  'invalid_url',
  'invalid_choice',
  'invalid_social_link',
  'wrong_social_platform',
] as const
type CataloguedCode = (typeof CATALOGUED_CODES)[number]

/** The catalogue's message for a code; a social code names the platform. */
type FieldErrorTranslator = (code: CataloguedCode, platform: string) => string

/**
 * A server field error in the reader's language: the catalogue's message for a code it knows
 * (the server sends `invalid_phone`, `required`…), else the server's own message as it is.
 */
function fieldErrorMessage(
  error: FieldErrorPayload,
  field: FormFieldDef | undefined,
  tErrors: FieldErrorTranslator,
): string {
  const code = error.code as CataloguedCode | undefined
  if (!code || !CATALOGUED_CODES.includes(code)) return error.message
  if (code === 'invalid_social_link' || code === 'wrong_social_platform') {
    // The message names the platform; a field this form does not draw falls back to the server's.
    return field?.socialPlatform
      ? tErrors(code, SOCIAL_PLATFORM_NAMES[field.socialPlatform])
      : error.message
  }
  return tErrors(code, '')
}
