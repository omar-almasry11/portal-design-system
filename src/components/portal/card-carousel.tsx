'use client'

import * as React from 'react'
import Autoplay from 'embla-carousel-autoplay'
import Fade from 'embla-carousel-fade'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'
import { Button } from '@/components/ui/button'
import { type CarouselApi, Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

export type CardCarouselProps = {
  /** One slide each, usually a `ContentCard`. Slides stretch to the tallest one. */
  slides: React.ReactNode[]
  /** Accessible name for the carousel region; defaults to a generic "Featured". */
  label?: string
  /** Advance every five seconds. Never runs under reduced motion. */
  autoplay?: boolean
  /**
   * Aspect of the slide media — dots sit just under that frame (inside the card, not on the image).
   * Match `ContentCard`'s `mediaAspect` (`wide` for home ads).
   */
  mediaAspect?: 'video' | 'wide'
  className?: string
}

/**
 * A one-card-at-a-time slider for promotional cards, such as a home page's advertisement
 * slider. Slides cross-fade (instant under reduced motion). Arrows sit over the top-right of
 * the slide (over the card's image); dots sit under the media inside the card. Autoplay pauses
 * on hover and focus and stops after any interaction; slides that are not showing are `inert`,
 * so keyboard focus never lands on a card that is off screen.
 */
export function CardCarousel({
  slides,
  label,
  autoplay = false,
  mediaAspect = 'wide',
  className,
}: CardCarouselProps) {
  const t = useTranslations('Primitives.carousel')
  const [api, setApi] = React.useState<CarouselApi>()
  const prefersReducedMotion = usePrefersReducedMotion()

  // Create plugins once via state (reading a ref during render is disallowed).
  const [fadePlugin] = React.useState(() => Fade())
  const [autoplayPlugin] = React.useState(() =>
    Autoplay({ delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true, stopOnFocusIn: true }),
  )

  // Read embla's selection/snap state through an external store, not an effect.
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!api) return () => {}
      api.on('select', onChange).on('reInit', onChange)
      return () => {
        api.off('select', onChange).off('reInit', onChange)
      }
    },
    [api],
  )
  const selected = React.useSyncExternalStore(
    subscribe,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  )

  const total = slides.length
  const hasControls = total > 1
  const runAutoplay = autoplay && hasControls && !prefersReducedMotion
  const plugins = runAutoplay ? [fadePlugin, autoplayPlugin] : [fadePlugin]

  return (
    <div
      className={cn(
        'relative',
        // Room under the media for the dots so they don't cover the title.
        hasControls && '**:data-[slot=card-content]:pt-10',
        className,
      )}
    >
      <Carousel
        setApi={setApi}
        opts={{
          loop: hasControls,
          // Embla duration units; 0 skips the fade when the user prefers reduced motion.
          duration: prefersReducedMotion ? 0 : 60,
        }}
        plugins={plugins}
        aria-label={label || t('label')}
      >
        {/* Neutralize the shared carousel slide gutter — fade stacks slides full-bleed. */}
        <CarouselContent className="ml-0">
          {slides.map((slide, index) => (
            <CarouselItem
              key={index}
              aria-label={t('slide', { index: index + 1, total })}
              inert={index !== selected}
              className="pl-0"
            >
              {slide}
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {hasControls && (
        <>
          <div className="absolute top-3 right-3 z-10 flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label={t('previous')}
              onClick={() => api?.scrollPrev()}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label={t('next')}
              onClick={() => api?.scrollNext()}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>

          {/* Measure the media frame, then place dots just under it (still inside the card). */}
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 top-0',
              mediaAspect === 'wide' ? 'aspect-2/1' : 'aspect-video',
            )}
          >
            <div className="pointer-events-auto absolute inset-x-0 top-full flex justify-center gap-2 py-3">
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={t('goTo', { index: index + 1 })}
                  aria-current={index === selected}
                  onClick={() => api?.scrollTo(index)}
                  className={cn(
                    'focus-visible:ring-focus-ring h-2 rounded-full transition-[width,background-color] outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none',
                    index === selected
                      ? 'bg-brand-ink w-6'
                      : 'bg-brand-ink/30 hover:bg-brand-ink/60 w-2',
                  )}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
