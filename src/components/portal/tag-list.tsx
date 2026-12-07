import { CountryFlag } from '@/components/portal/country-flag'
import { Tag } from '@/components/ui/tag'

/**
 * A wrapping row of outline tags for a list of values: a partner's amenities, an advisor's
 * specialities, an agency's excluded partners. With `label`, a small heading names the group,
 * for several groups in one section.
 *
 * `flags` draws each value's country flag. Opt-in, not automatic: only a list drawn from a
 * country list (destinations) should set it, because matching a country name inside free text
 * (amenities, keywords) would put wrong flags on a profile.
 */
export function TagList({
  values,
  label,
  flags = false,
}: {
  values: string[]
  label?: string
  flags?: boolean
}) {
  const list = (
    <ul className="flex max-w-full flex-wrap gap-2">
      {values.map((value, index) => (
        <li key={`${value}-${index}`}>
          <Tag
            variant="outline"
            size={flags ? 'md' : 'sm'}
            className={flags ? 'gap-2.5' : undefined}
          >
            {flags && <CountryFlag name={value} className="h-4 w-5" />}
            {value}
          </Tag>
        </li>
      ))}
    </ul>
  )

  if (!label) return list

  return (
    <div className="space-y-2">
      <h3 className="text-muted-foreground text-copy-14 mb-0 font-sans font-medium">{label}</h3>
      {list}
    </div>
  )
}
