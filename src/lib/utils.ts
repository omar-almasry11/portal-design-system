import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Register the design system's custom spacing, container and type scales (see
// tokens/theme.css) with tailwind-merge so it recognizes utilities
// like `gap-section`, `p-card`, `max-w-content` and `text-copy-14` as their core
// counterparts. Without this, a base component's `p-card` or `max-w-content` and
// an instance reset would BOTH survive the merge and CSS source order would
// silently decide the winner. The type scale is worse: an unknown `text-label-14`
// is read as a text *colour*, so it strips a real colour like
// `text-chip-foreground` (default Tag lost its white label ink).
// Keep these lists in sync with the custom token keys (`--spacing-*`,
// `--container-*`, `--text-*`).
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      container: ['reading', 'content', 'wide'],
      text: [
        'heading-48',
        'heading-40',
        'heading-32',
        'heading-24',
        'heading-20',
        'button-16',
        'button-14',
        'label-16',
        'label-14',
        'label-12',
        'label-12-mono',
        'copy-18',
        'copy-16',
        'copy-14',
      ],
      spacing: [
        'grid',
        'heading',
        'section',
        'card',
        'card-compact',
        'card-snug',
        'page-inline',
        'page-block',
        'page-block-start',
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
