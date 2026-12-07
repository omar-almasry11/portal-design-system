import { cn } from '@/lib/utils'

// Brand inks only: maroon, navy, ocean and the accessible orange.
const tones = ['text-brand-ink', 'text-foreground', 'text-link', 'text-action-ink'] as const

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('')
}

/** The same name always gets the same tone, so a list doesn't reshuffle between renders. */
function toneOf(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return tones[hash % tones.length]
}

export type PlaceholderLogoProps = {
  /** The organisation's name; drives the monogram, the wordmark and the tone. */
  name: string
  className?: string
}

/**
 * A stand-in logo for preview data: a monogram and the name set as a wordmark. It is never a
 * real brand's mark — swap it for the partner's uploaded logo once the data has one. Decorative:
 * the card it sits in already names the partner.
 */
export function PlaceholderLogo({ name, className }: PlaceholderLogoProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex size-full flex-col items-center justify-center gap-2 text-center',
        toneOf(name),
        // On the logo mat (`bg-brand-surface`), which stays light in the dark theme, it takes
        // the mat's own ink rather than a tone meant for a dark surface.
        'dark:in-[.bg-brand-surface]:text-brand-surface-foreground',
        className,
      )}
    >
      <span className="text-heading-20 grid size-12 place-items-center rounded-full border-2 border-current">
        {initialsOf(name)}
      </span>
      <span className="text-label-12 max-w-48 uppercase">{name}</span>
    </div>
  )
}
