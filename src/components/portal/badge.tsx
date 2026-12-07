import type { ReactElement, SVGProps } from 'react'

import { PartnerOfTheMonthMark } from './badges/partner-of-the-month'
import { StrategicPartnerMark } from './badges/strategic-partner'

type MarkProps = SVGProps<SVGSVGElement> & { title?: string; eyebrow?: string }
type MarkComponent = (props: MarkProps) => ReactElement

type BadgeDefinition = {
  title: string
  Mark: MarkComponent
  /** The mark has a category line (e.g. "Cruise" on Partner of the Month). */
  eyebrow?: boolean
  /** `pill` sits in a card's corner; `stamp` is a square seal laid over an image. */
  shape: 'pill' | 'stamp'
}

/**
 * Registry of designation badges (branded SVG lockups). Add a partner-type
 * badge by dropping its mark under `./badges/` and registering it here — the
 * `variant` union and Storybook coverage follow automatically.
 */
const BADGE_VARIANTS = {
  'strategic-partner': { title: 'Strategic Partner', Mark: StrategicPartnerMark, shape: 'pill' },
  'partner-of-the-month': {
    title: 'Partner of the Month',
    Mark: PartnerOfTheMonthMark,
    eyebrow: true,
    shape: 'stamp',
  },
} satisfies Record<string, BadgeDefinition>

export type BadgeVariant = keyof typeof BADGE_VARIANTS

/** Ordered list of every registered variant (drives stories/pickers). */
export const badgeVariantList = Object.keys(BADGE_VARIANTS) as BadgeVariant[]

/** A variant's shape, so a layout can place pills and stamps differently. */
export function badgeShape(variant: BadgeVariant): BadgeDefinition['shape'] {
  return BADGE_VARIANTS[variant].shape
}

export type BadgeProps = SVGProps<SVGSVGElement> & {
  /** Which designation lockup to render. */
  variant: BadgeVariant
  /** Override the accessible name (defaults to the variant's label, with the eyebrow). */
  title?: string
  /**
   * Category line for marks that have one (Partner of the Month: "Cruise", "Hotel"…).
   * Ignored by marks without one.
   */
  eyebrow?: string
}

/**
 * Designation badge — a branded SVG lockup marking a partner status (Strategic
 * Partner, Partner of the Month, and future partner-type badges). Distinct from `Tag`
 * (`@/components/ui/tag`), which is the text-chip/pill family. The base artwork inherits
 * `currentColor` so a badge can use the approved foreground on a brand surface; fixed brand
 * accents stay unchanged. Sizes to container width — constrain with a width class.
 *
 * @example <Badge variant="strategic-partner" className="w-48" />
 * @example <Badge variant="partner-of-the-month" eyebrow="Cruise" className="w-28" />
 */
export function Badge({ variant, title, eyebrow, ...props }: BadgeProps) {
  const definition: BadgeDefinition = BADGE_VARIANTS[variant]
  const { Mark } = definition
  const withEyebrow = definition.eyebrow && eyebrow ? eyebrow : undefined
  const name = title ?? (withEyebrow ? `${withEyebrow} ${definition.title}` : definition.title)

  return withEyebrow ? (
    <Mark title={name} eyebrow={withEyebrow} {...props} />
  ) : (
    <Mark title={name} {...props} />
  )
}
