import type { SVGProps } from 'react'

import { cn } from '@/lib/utils'

// "PARTNER" is set on an arch: each letter sits on a circle below the badge and leans with it.
// Positions are computed once, so no `<textPath>` (and no element id that could repeat when
// several badges share a page).
const ARCH = { cx: 180, cy: 420, radius: 260, spreadDegrees: 24 }
const archLetters = [...'PARTNER'].map((letter, index, letters) => {
  const degrees = -ARCH.spreadDegrees + (index * 2 * ARCH.spreadDegrees) / (letters.length - 1)
  const radians = (degrees * Math.PI) / 180
  return {
    letter,
    x: ARCH.cx + ARCH.radius * Math.sin(radians),
    y: ARCH.cy - ARCH.radius * Math.cos(radians),
    degrees,
  }
})

/**
 * "Partner of the Month" stamp — the vector artwork behind
 * `<Badge variant="partner-of-the-month" />`: a hand-drawn frame
 * on the cream surface, an optional category line ("CRUISE"), "PARTNER" on an arch, "of the",
 * "MONTH". Ink inherits `currentColor` (default the ocean `text-link`). Prefer the `Badge`
 * wrapper over importing this directly.
 */
export function PartnerOfTheMonthMark({
  className,
  title = 'Partner of the Month',
  eyebrow,
  ...props
}: SVGProps<SVGSVGElement> & { title?: string; eyebrow?: string }) {
  // Without a category line the words move up to stay centred in the frame.
  const offset = eyebrow ? 0 : -28

  return (
    <svg
      viewBox="0 0 360 340"
      role="img"
      aria-label={title}
      className={cn('text-link h-auto w-full', className)}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{title}</title>
      <rect x="19" y="18" width="322" height="305" className="fill-brand-surface" />
      <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        <path
          strokeWidth="5"
          d="M21 19 L120 17.5 L240 18.5 L339 17 L340.5 120 L339.5 230 L341 322 L240 323.5 L120 322 L19 323 L20 230 L18.5 120 Z"
        />
        <path
          strokeWidth="2"
          opacity="0.6"
          d="M23 21.5 L180 20 L337.5 19.5 L338 170 L338.5 320.5 L180 320 L21.5 321 L22 170 Z"
        />
      </g>
      {/* An illustration: its text is sized and weighted in SVG units like the rest of the
          artwork, so it takes only the family roles, not the page type scale. */}
      <g fill="currentColor" textAnchor="middle" transform={`translate(0 ${offset})`}>
        {eyebrow && (
          <text
            x="180"
            y="92"
            fontSize="30"
            fontWeight="800"
            letterSpacing="4"
            className="font-body"
          >
            {eyebrow.toUpperCase()}
          </text>
        )}
        {archLetters.map(({ letter, x, y, degrees }, index) => (
          <text
            key={index}
            x={x}
            y={y}
            fontSize="48"
            transform={`rotate(${degrees} ${x} ${y})`}
            className="font-display"
          >
            {letter}
          </text>
        ))}
        <text x="180" y="232" fontSize="30" fontStyle="italic" className="font-display">
          of the
        </text>
        <text x="180" y="292" fontSize="66" letterSpacing="2" className="font-display">
          MONTH
        </text>
      </g>
    </svg>
  )
}
