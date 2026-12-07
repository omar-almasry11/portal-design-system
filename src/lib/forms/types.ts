/**
 * Entity-agnostic form configuration types.
 *
 * `EntityForm` is the shared form pattern. It serves partner edit, marketing asset
 * edit, offer edit and admin user edit, so these types hold no partner vocabulary.
 * A consumer binds them to its own section union.
 */

import type { SocialPlatform } from '@/components/icons/social'

import type { LinkedInKind } from './social-links'

export type FieldOption = { value: string; label: string }

/**
 * Widget kinds a field can declare.
 *
 * Every kind whose data the server can already store has a real widget. `richtext` and
 * `image` are wired pragmatically against existing columns (HTML textarea, image URL
 * preview) and have known upgrades; `imageGrid` and `documents` are the only kinds
 * still rendering a stand-in, because no table, storage backend, or upload endpoint
 * exists for them yet — see `PENDING_CONTROLS` in `components/portal/field-renderer.tsx`.
 */
export type FormFieldControl =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'select'
  | 'multiselect'
  | 'tags'
  | 'image'
  | 'imageGrid'
  | 'documents'
  | 'videoUrls'
  | 'phone'
  | 'email'
  | 'url'
  | 'social'
  | 'date'
  /**
   * A whole number of at least 0 (a partner's number of rooms). The form keeps the text that was
   * typed; the save that sends it turns it into a number, and the server checks it.
   */
  | 'number'

export type FormFieldDef<TSection extends string = string> = {
  /** Record key. snake_case, matching the server's field name exactly. */
  key: string
  label: string
  control: FormFieldControl
  section: TSection
  /** Helper text rendered under the control. */
  help?: string
  placeholder?: string
  required?: boolean
  /** Rendered but not editable, e.g. a read-only Company Name. */
  disabled?: boolean
  /** Omitted means "applies to every category". */
  categories?: string[]
  /** Categories this field is hidden for, for rules expressed as "all categories except …". */
  excludeCategories?: string[]
  options?: FieldOption[]
  maxLength?: number
  /**
   * For `select` / `multiselect` fields: a leading adornment on each option and chip.
   * A closed union rather than a boolean, so a second kind can be added without a
   * second flag — and so the registry stays serializable data rather than holding JSX.
   */
  optionIcon?: 'country-flag' | 'payment-method'
  /**
   * For `image` fields: how the value is rendered on the record's own page, so the
   * editor previews the same crop. A logo shown in a padded square and a banner shown
   * as a wide strip are different pictures of the same URL, and an editor that gets
   * this wrong quietly misleads about what was chosen.
   */
  imageShape?: 'square' | 'banner'
  /**
   * For `image` fields whose column only an upload may fill (the advisor's photo: the server
   * publishes the URL itself and takes none from a client). The control then offers Upload and
   * Remove and no "paste a URL", which would be an edit the save has nowhere to send.
   */
  imageUploadOnly?: boolean
  /**
   * For `social` fields: the platform the field holds. The field takes a handle or a link to that
   * site, which the server stores as the profile link (`lib/forms/social-links.ts`).
   */
  socialPlatform?: SocialPlatform
  /**
   * For a LinkedIn `social` field: what a bare name becomes, a company page (the default, for
   * partners and agencies) or a person's (`in`, for advisors), as the server's field says.
   */
  linkedinKind?: LinkedInKind
  /**
   * For `richtext` fields: the formatting offered. `basic` (the default) is bold, italic, lists and
   * links; `full` adds two heading levels, for a long text such as an About.
   */
  richTextPreset?: 'basic' | 'full'
  /** Override the form grid width. Omitted uses control defaults (e.g. richtext → 2 cols). */
  colSpan?: 1 | 2
  /** Stretch the control to fill its grid cell (e.g. a textarea beside a tall image field). */
  fillHeight?: boolean
}

export type FormSectionDef<TSection extends string = string> = {
  id: TSection
  title: string
  /** The grey helper line beside the section title. */
  description: string
  categories?: string[]
  /**
   * Categories this section is hidden for, for rules expressed as "all
   * categories except …".
   */
  excludeCategories?: string[]
  /**
   * `fields` — a flat list of controls. May also carry an entry in `EntityForm`'s
   *   `customBodies`, appended after the fields, for a section that is mostly a field
   *   list plus one thing the registry cannot express (Media: a video-URL column plus
   *   an image library with no column behind it).
   * `repeatable` — N items, each with its own sub-fields, rendered by `RepeatableSection`. The
   *   items live in the form under the section's `id` (`testimonials.0.writer`).
   * `custom` — a bespoke body *instead of* a field list, for sections that genuinely do
   *   not decompose into fields at all (Commission Contract Uploads).
   */
  kind: 'fields' | 'repeatable' | 'custom'
  repeatable?: {
    addLabel: string
    /** Which item field supplies the item's heading. */
    itemTitleKey: string
    itemFields: FormFieldDef<TSection>[]
    /**
     * The most items the record holds; Add is disabled once the list is that long. A comfort
     * only: the rule is the server's, and its refusal still shows if it ever arrives.
     */
    maxItems?: number
    /** Said beside the disabled Add button once `maxItems` is reached. */
    maxItemsMessage?: string
    /** The heading of an item whose title field is still blank. */
    untitledItemLabel?: string
    /** The remove button's visible text ("Delete"). Absent means items cannot be removed. */
    removeLabel?: string
    /** The remove button's accessible name, with `{title}` for the item's heading. */
    removeItemLabel?: string
    /** Shown in place of the list when it is empty. */
    emptyMessage?: string
  }
}

/** What removing a repeatable item resolves to: removed, or kept with a message to show. */
export type RepeatableRemoval = { ok: true } | { ok: false; message: string }

/** The copy of the confirmation asked before an item is removed. */
export type RepeatableRemoveConfirmation = {
  title: string
  description: string
  confirmLabel: string
}

/** Rail dot state. Deliberately not a completeness score. */
export type RailSectionState = 'empty' | 'filled' | 'error'

/**
 * One field error of a save, as the server's 422 response names it. `code` is the check's code
 * when it has one (`required`, `invalid_phone`, `invalid_email`, `invalid_url`…): `EntityForm`
 * shows the catalogue's message for a code it knows and `message` otherwise.
 *
 * Lives here rather than in `entity-form.tsx` so a `'use server'` action can import it
 * without reaching into a `'use client'` module.
 */
export type FieldErrorPayload = { field: string; message: string; code?: string }

/**
 * What an image upload or removal resolves to. `url` is the value now stored
 * server-side — the caller has already persisted it by the time this returns.
 *
 * Lives here rather than in `media-context.tsx` for the same reason `FieldErrorPayload`
 * does: a `'use server'` action needs to name it, and that module is `'use client'`.
 */
export type ImageMutationResult = { ok: true; url: string } | { ok: false; message: string }

/**
 * What an `EntityForm` submit handler must resolve to.
 *
 * `values`, on success, is the record as the server now holds it, in the form's own shape. The
 * form then resets to those instead of to what was submitted. A save that creates rows needs
 * this: a new testimonial comes back with its id, and without it the next Save would create the
 * same testimonial again.
 */
export type EntityFormSubmitResult = {
  ok: boolean
  errors?: FieldErrorPayload[]
  values?: Record<string, unknown>
}

/**
 * Category-gating predicate shared by both registry selectors. An absent
 * restriction means unrestricted; an empty array means nothing matches.
 * `excludeCategories` is the inverse form and takes precedence over `categories`.
 */
export function appliesTo(
  categories: string[] | undefined,
  category: string,
  excludeCategories?: string[],
): boolean {
  // Exclusions win: the rules are expressed as "all categories except …",
  // and an allowlist of every-category-but-one silently drops the section whenever
  // a new category is added.
  if (excludeCategories?.includes(category)) return false
  if (categories === undefined) return true
  return categories.includes(category)
}
