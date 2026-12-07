import { countryIso, hasFlag } from '@/lib/geo/country-iso'
import { cn } from '@/lib/utils'

/**
 * The flag for a country, by its ISO code or its *display name*, or nothing at all.
 *
 * Addresses store the ISO code (`code`); partner lists such as destinations store the name
 * (`name`), resolved through `lib/geo/country-iso.ts`, exact-match only. A code with no file in
 * `public/flags/` renders nothing, like a name the table does not know.
 * A value that is not a country (`East Africa`, `Holy Land`) renders nothing, so the
 * chip beside it is simply a chip. That is the intended outcome, not a gap to paper over.
 *
 * **Decorative, so `alt=""`.** Every use sits next to the country's own name, and a
 * screen reader announcing "Kenya flag Kenya" is worse than announcing "Kenya".
 *
 * Served from `public/flags/` (flag-icons 7.5.0, MIT) rather than an emoji, because
 * Windows ships no flag glyphs: 🇰🇪 renders as the letters `KE` in Chrome and Edge on
 * Windows, which is most of the member base. Static files, so only the flags actually
 * shown are ever fetched, and they cache indefinitely.
 */
export function CountryFlag({
  name,
  code,
  className,
}: {
  /** Country display name as stored, e.g. `"Kenya"`. Case-insensitive. */
  name?: string | null
  /** ISO 3166-1 alpha-2 code, e.g. `"KE"`, as addresses store it. Wins over `name`. */
  code?: string | null
  className?: string
}) {
  const iso = code ? (hasFlag(code) ? code.trim().toLowerCase() : undefined) : countryIso(name)
  if (!iso) return null

  return (
    /*
     * A 20px static local SVG: `next/image` cannot optimize SVG, and would add a wrapper
     * element per chip for no benefit. The rule's LCP/bandwidth rationale does not apply.
     */
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${iso}.svg`}
      alt=""
      width={20}
      height={15}
      loading="lazy"
      decoding="async"
      // A hairline ring keeps flags with white edges (Japan, Nigeria) from bleeding
      // into a light chip background; a token role, so it holds in the dark theme too.
      className={cn(
        'ring-border-hover h-3 w-4 shrink-0 rounded-[2px] object-cover ring-1',
        className,
      )}
    />
  )
}
