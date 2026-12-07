import { Banknote, Globe, Landmark, Link2 } from 'lucide-react'

import { PAYMENT_METHOD_META, isPaymentMethod } from '@/lib/payments/payment-methods'
import { cn } from '@/lib/utils'

const GLYPHS = {
  bank: Landmark,
  cash: Banknote,
  globe: Globe,
  link: Link2,
} as const

/**
 * The mark for a `payment_methods` value, or nothing for a value we do not know.
 *
 * **Deliberately not the card networks' own logos.** Visa, Mastercard, American Express
 * and the rest are registered trademarks whose acceptance marks come with published
 * rules — approved artwork, minimum sizes, no recolouring. Shipping real artwork on a
 * member-facing page is a brand and legal decision, not an engineering one, so this
 * renders a neutral tile carrying the network's short name in the portal's own type.
 *
 * Swapping in official marks later is the same shape as `CountryFlag`: drop the approved
 * files into `public/`, add a path per method, and render an `<img>` instead of the tile.
 * Nothing else in the tree changes.
 *
 * Methods with no mark to abbreviate — a wire transfer, cash — get a `lucide` glyph
 * instead. Decorative in both cases: the chip beside it already carries the label.
 */
export function PaymentMethodIcon({ method, className }: { method: string; className?: string }) {
  if (!isPaymentMethod(method)) return null

  const meta = PAYMENT_METHOD_META[method]

  if (meta.glyph) {
    const Glyph = GLYPHS[meta.glyph]
    return <Glyph aria-hidden="true" className={cn('size-3.5 shrink-0', className)} />
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        // Brand-neutral by design — tokens only, no network colours (lint-enforced, and
        // recolouring an acceptance mark would breach the networks' rules anyway).
        'border-border bg-background text-muted-foreground text-label-12 inline-flex h-4 w-7 shrink-0 items-center justify-center rounded-[3px] border leading-none font-semibold tracking-tight',
        className,
      )}
    >
      {meta.mark}
    </span>
  )
}
