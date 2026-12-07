import { cn } from '@/lib/utils'

export type LogoProps = {
  className?: string
  /** Accessible name when the logo carries meaning on its own. */
  label?: string
  /** Hide the SVG when a surrounding link or adjacent text already supplies the name. */
  'aria-hidden'?: boolean
}

/*
 * Placeholder marks. They hold the place, size and colour behaviour of a real product logo:
 * single-colour, `currentColor`, the same aspect ratios. Replace the shapes with your own logo.
 */

/** Placeholder product wordmark: a mark and the word "Portal". Inherits `currentColor`. */
export function Wordmark({ className, label = 'Portal', 'aria-hidden': ariaHidden }: LogoProps) {
  return (
    <svg
      viewBox="0 0 678 157"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : label}
      aria-hidden={ariaHidden || undefined}
      className={cn('h-8 w-auto', className)}
    >
      <rect
        x="4"
        y="4"
        width="149"
        height="149"
        rx="40"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
      />
      <circle cx="78.5" cy="78.5" r="30" />
      <text
        x="196"
        y="112"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="104"
        fontWeight="400"
        letterSpacing="-3"
      >
        Portal
      </text>
    </svg>
  )
}

/** Placeholder compact mark, for where the wordmark does not fit. Inherits `currentColor`. */
export function Monogram({ className, label = 'Portal', 'aria-hidden': ariaHidden }: LogoProps) {
  return (
    <svg
      viewBox="0 0 157 157"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : label}
      aria-hidden={ariaHidden || undefined}
      className={cn('h-10 w-auto', className)}
    >
      <rect
        x="4"
        y="4"
        width="149"
        height="149"
        rx="40"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
      />
      <circle cx="78.5" cy="78.5" r="30" />
    </svg>
  )
}
