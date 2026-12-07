import { getImageProps } from 'next/image'

import { cn } from '@/lib/utils'

type IllustrationProps = {
  /** A single-colour drawing on a transparent ground, under `public/placeholders/illustrations/`. */
  src: string
  /** The file's own pixel size; sets the shape of the box. */
  width: number
  height: number
  /** Sizes the drawing (`h-16 w-auto`, `w-24`); it has no size of its own. */
  className?: string
}

/**
 * A brand line drawing, tinted with the `brand-ink` role instead of the colour saved in the file.
 *
 * The file is used as a mask over a `bg-brand-ink` box, so one drawing is Bordeaux on the light
 * portal and Sky on the dark one, and follows any later change to the role. Decorative only: it
 * carries no name, so the text beside it must say everything.
 */
export function Illustration({ src, width, height, className }: IllustrationProps) {
  // The same resized file `next/image` would serve, so the mask is not the full-size original.
  const { props } = getImageProps({ src, width, height, alt: '' })

  return (
    <span
      aria-hidden
      data-slot="illustration"
      className={cn(
        'bg-brand-ink inline-block shrink-0 mask-contain mask-center mask-no-repeat',
        className,
      )}
      // A file address and a shape, not a colour: the colour is the role above.
      style={{ maskImage: `url("${props.src}")`, aspectRatio: `${width} / ${height}` }}
    />
  )
}
