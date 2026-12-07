'use client'

import { useState } from 'react'
import { Images } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Lightbox from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/counter.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'

import { fillRows, type RowTile } from '@/lib/media/fill-rows'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export type GalleryImage = { src: string; alt?: string; thumbnail?: string }

/** How many photos the mosaic shows before "Show all" (one large, four small). */
export const MOSAIC_VISIBLE = 5

/**
 * Where each tile of the mosaic sits, by how many tiles there are. Phones: the first photo full
 * width, the rest in one row under it (a 12-column grid). From `md`: a 4 × 2 grid in a 2:1 frame,
 * the first photo filling the left half.
 */
const MOSAIC_TILES: Record<number, string[]> = {
  1: ['col-span-12 aspect-video md:col-span-4 md:row-span-2'],
  2: [
    'col-span-12 aspect-video md:col-span-2 md:row-span-2',
    'col-span-12 aspect-video md:col-span-2 md:row-span-2',
  ],
  3: [
    'col-span-12 aspect-video md:col-span-2 md:row-span-2',
    'col-span-6 aspect-square md:col-span-2',
    'col-span-6 aspect-square md:col-span-2',
  ],
  4: [
    'col-span-12 aspect-video md:col-span-2 md:row-span-2',
    'col-span-4 aspect-square md:col-span-1',
    'col-span-4 aspect-square md:col-span-1',
    'col-span-4 aspect-square md:col-span-2',
  ],
  5: [
    'col-span-12 aspect-video md:col-span-2 md:row-span-2',
    'col-span-3 aspect-square md:col-span-1',
    'col-span-3 aspect-square md:col-span-1',
    'col-span-3 aspect-square md:col-span-1',
    'col-span-3 aspect-square md:col-span-1',
  ],
}

/**
 * A partner's (or any record's) photos, opening a full-screen gallery (yet-another-react-lightbox
 * with its thumbnail strip, counter and zoom).
 *
 * - `mosaic` (the profile Media card): at most five photos, one large and four small, so the card
 *   keeps one height whatever the number of photos; "Show all N photos" opens the gallery, where
 *   the thumbnail strip and the counter show where the reader is.
 * - `grid`: every photo as a square thumbnail, `columns` across; a last row that is not full
 *   stretches its photos to fill it at the same height (`lib/media/fill-rows.ts`).
 *
 * Neither layout leaves an empty spot at the end: the mosaic's tile table covers one to five
 * photos without a gap, and the grid stretches its last row.
 */
export function MediaGallery({
  images,
  layout = 'grid',
  columns = 3,
  className,
}: {
  images: GalleryImage[]
  layout?: 'grid' | 'mosaic'
  columns?: 2 | 3 | 4
  className?: string
}) {
  const t = useTranslations('Primitives.gallery')
  const [index, setIndex] = useState(-1)

  // An empty or blank alt is no label at all: fall back to a numbered one.
  const label = (image: GalleryImage, i: number) =>
    image.alt?.trim() ? image.alt : t('openImage', { index: i + 1 })

  const several = images.length > 1
  const lightbox = (
    <Lightbox
      open={index >= 0}
      close={() => setIndex(-1)}
      index={Math.max(0, index)}
      slides={images.map((img) => ({ src: img.src, alt: img.alt }))}
      plugins={several ? [Thumbnails, Counter, Zoom] : [Zoom]}
      thumbnails={{ width: 96, height: 64, border: 0, gap: 8, imageFit: 'cover' }}
      labels={{
        Previous: t('previous'),
        Next: t('next'),
        Close: t('close'),
        'Zoom in': t('zoomIn'),
        'Zoom out': t('zoomOut'),
      }}
    />
  )

  if (layout === 'mosaic') {
    const shown = images.slice(0, MOSAIC_VISIBLE)
    const tiles = MOSAIC_TILES[shown.length] ?? []
    return (
      <div className={cn('relative', className)}>
        <div className="grid grid-cols-12 gap-2 md:aspect-2/1 md:grid-cols-4 md:grid-rows-2">
          {shown.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={label(img, i)}
              className={cn(
                'focus-visible:ring-ring/50 focus-visible:ring-offset-background group relative overflow-hidden rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-offset-2 md:aspect-auto',
                tiles[i],
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.thumbnail ?? img.src}
                alt={img.alt ?? ''}
                loading="lazy"
                className="absolute inset-0 size-full object-cover transition-transform motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            </button>
          ))}
        </div>
        {images.length > MOSAIC_VISIBLE && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setIndex(0)}
            // Over the top right corner, on the large first photo at every width.
            className="absolute top-3 right-3"
          >
            <Images aria-hidden />
            {t('showAll', { count: images.length })}
          </Button>
        )}
        {lightbox}
      </div>
    )
  }

  // Phones always show two across; the wider breakpoints follow `columns`.
  const [smColumns, lgColumns] = GRID_COLUMNS[columns]
  const tiles = {
    base: fillRows(images.length, 2),
    sm: fillRows(images.length, smColumns),
    lg: fillRows(images.length, lgColumns),
  }

  return (
    <>
      <div className={cn('gap-grid grid grid-cols-12', className)}>
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={label(img, i)}
            className={cn(
              'focus-visible:ring-ring/50 focus-visible:ring-offset-background group relative overflow-hidden rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
              tileClasses(tiles.base[i]!, 'base'),
              tileClasses(tiles.sm[i]!, 'sm'),
              tileClasses(tiles.lg[i]!, 'lg'),
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.thumbnail ?? img.src}
              alt={img.alt ?? ''}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          </button>
        ))}
      </div>
      {lightbox}
    </>
  )
}

/** The grid's columns from `sm` and from `lg`, by the `columns` asked for. */
const GRID_COLUMNS = { 2: [2, 2], 3: [2, 3], 4: [3, 4] } as const

type Breakpoint = 'base' | 'sm' | 'lg'

/** Written out in full so Tailwind sees every class. */
const SPAN_CLASSES: Record<Breakpoint, Record<RowTile['span'], string>> = {
  base: { 3: 'col-span-3', 4: 'col-span-4', 6: 'col-span-6', 12: 'col-span-12' },
  sm: { 3: 'sm:col-span-3', 4: 'sm:col-span-4', 6: 'sm:col-span-6', 12: 'sm:col-span-12' },
  lg: { 3: 'lg:col-span-3', 4: 'lg:col-span-4', 6: 'lg:col-span-6', 12: 'lg:col-span-12' },
}

const RATIO_CLASSES: Record<Breakpoint, Record<RowTile['ratio'], string>> = {
  base: {
    '1/1': 'aspect-square',
    '3/2': 'aspect-3/2',
    '2/1': 'aspect-2/1',
    '3/1': 'aspect-3/1',
    '4/1': 'aspect-4/1',
    '4/3': 'aspect-4/3',
  },
  sm: {
    '1/1': 'sm:aspect-square',
    '3/2': 'sm:aspect-3/2',
    '2/1': 'sm:aspect-2/1',
    '3/1': 'sm:aspect-3/1',
    '4/1': 'sm:aspect-4/1',
    '4/3': 'sm:aspect-4/3',
  },
  lg: {
    '1/1': 'lg:aspect-square',
    '3/2': 'lg:aspect-3/2',
    '2/1': 'lg:aspect-2/1',
    '3/1': 'lg:aspect-3/1',
    '4/1': 'lg:aspect-4/1',
    '4/3': 'lg:aspect-4/3',
  },
}

function tileClasses(tile: RowTile, breakpoint: Breakpoint) {
  return cn(SPAN_CLASSES[breakpoint][tile.span], RATIO_CLASSES[breakpoint][tile.ratio])
}
