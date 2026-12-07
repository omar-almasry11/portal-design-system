/**
 * Presentation for each `payment_methods` value.
 *
 * The server owns the vocabulary. This file names the values itself, so the shared components
 * that draw them import nothing from the portal's data. Labels live here because the server sends
 * codes, not display names, and the wording on a member-facing page is this app's call.
 *
 * `mark` is the short form drawn inside a card tile. Card networks get one; everything
 * else gets a `lucide` glyph, because "wire transfer" has no mark to abbreviate.
 */
export type PaymentMethodMeta = {
  label: string
  /** Card networks only — the letters drawn in the tile. */
  mark?: string
  /** Everything else — the `lucide` icon name resolved in `PaymentMethodIcon`. */
  glyph?: 'bank' | 'cash' | 'globe' | 'link'
}

export const PAYMENT_METHOD_META: Record<PaymentMethod, PaymentMethodMeta> = {
  visa: { label: 'Visa', mark: 'VISA' },
  mastercard: { label: 'Mastercard', mark: 'MC' },
  amex: { label: 'American Express', mark: 'AMEX' },
  discover: { label: 'Discover', mark: 'DISC' },
  jcb: { label: 'JCB', mark: 'JCB' },
  unionpay: { label: 'UnionPay', mark: 'UP' },
  diners_club: { label: 'Diners Club', mark: 'DC' },
  wire_transfer: { label: 'Wire / bank transfer', glyph: 'bank' },
  cash: { label: 'Cash', glyph: 'cash' },
  flywire: { label: 'Flywire', glyph: 'globe' },
  payment_link: { label: 'Payment link', glyph: 'link' },
}

/** Render order, so two partners listing the same methods look the same. */
export const PAYMENT_METHOD_ORDER = [
  'visa',
  'mastercard',
  'amex',
  'discover',
  'jcb',
  'unionpay',
  'diners_club',
  'wire_transfer',
  'cash',
  'flywire',
  'payment_link',
] as const

/** A payment method the portal knows how to draw: the names in `PAYMENT_METHOD_ORDER`. */
export type PaymentMethod = (typeof PAYMENT_METHOD_ORDER)[number]

/** `true` for a value the vocabulary knows — the guard before any lookup. */
export function isPaymentMethod(value: string): value is PaymentMethod {
  return Object.hasOwn(PAYMENT_METHOD_META, value)
}

/** The display label, falling back to the raw value rather than rendering nothing. */
export function paymentMethodLabel(value: string): string {
  return isPaymentMethod(value) ? PAYMENT_METHOD_META[value].label : value
}

/**
 * Stored values in the vocabulary's order, with anything unrecognized kept at the end.
 *
 * Nothing is dropped: a value the server accepted is a value the partner meant, and
 * silently hiding it would be worse than showing it without an icon.
 */
export function orderPaymentMethods(values: (string | null)[] | null | undefined): string[] {
  const present = (values ?? []).filter((value): value is string => Boolean(value))
  const known = PAYMENT_METHOD_ORDER.filter((method) => present.includes(method))
  const unknown = present.filter((value) => !isPaymentMethod(value))
  return [...known, ...unknown]
}
