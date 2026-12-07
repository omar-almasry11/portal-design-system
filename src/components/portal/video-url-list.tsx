'use client'

import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, CircleAlert, Play, Plus, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { readVideoLink, sameVideo, type VideoLinkProblem } from '@/lib/media/video-embed'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Tag } from '@/components/ui/tag'
import { VideoFrame } from './video-frame'

export type VideoUrlListProps = {
  /** Stored video links, in the order members see them (controlled). */
  value: string[]
  onChange: (next: string[]) => void
  disabled?: boolean
  /** Id applied to the paste box, so a `<FormLabel htmlFor>` resolves to a real input. */
  id?: string
  /** Wired to `FormDescription`/`FormMessage` ids so field help and errors are announced. */
  'aria-describedby'?: string
  /**
   * Declared for the same reason `TagInput` declares it: `FormControl` is a Slot, and an
   * undeclared prop would be dropped rather than reaching the `<input>` that needs it.
   */
  'aria-invalid'?: boolean
  className?: string
}

type Problem = VideoLinkProblem | 'duplicate'

/**
 * Edit control for a `media_videos` field: the partner's YouTube and Vimeo videos.
 *
 * One paste box rather than a row of raw URL inputs. A link is read as it is added
 * (`readVideoLink`): any common way of sharing a YouTube or Vimeo video is accepted (no
 * `https://`, a share link, the whole embed code), and anything else is refused there and
 * then, with a reason the person can act on. Pasting a good link into the empty box adds it
 * straight away. The server applies the same rule on save; this is the instant version of it.
 *
 * Each video becomes a card: a still (YouTube; Vimeo has none without an API call), the
 * provider, a Preview that plays it in a dialog, and up / down / remove. Order matters because
 * the profile shows the videos in this order. Links are stored in the one form the server keeps
 * (`canonicalVideoUrl`), so the saved list is consistent however each link was pasted.
 *
 * A stored link that is not a YouTube or Vimeo video is shown as a
 * warning card: it cannot be saved again as it is, and the card says what to do.
 *
 * Controlled; the only state it owns is the paste box, its message and the open preview.
 */
export function VideoUrlList({
  value,
  onChange,
  disabled = false,
  id,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
  className,
}: VideoUrlListProps) {
  const t = useTranslations('Primitives.videoLinks')
  const [draft, setDraft] = useState('')
  const [problem, setProblem] = useState<Problem | null>(null)
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const problemId = id ? `${id}-problem` : undefined
  const items = value.map((url) => ({ url, link: readVideoLink(url) }))

  /** Adds `raw` if it is a new video; otherwise shows why not. True when it was added. */
  const add = (raw: string): boolean => {
    const link = readVideoLink(raw)
    if (!link.ok) {
      setProblem(link.problem)
      return false
    }
    if (items.some((item) => item.link.ok && sameVideo(item.link.video, link.video))) {
      setProblem('duplicate')
      return false
    }
    onChange([...value, link.url])
    setDraft('')
    setProblem(null)
    setAnnouncement(
      t('added', { provider: t(`provider.${link.video.provider}`), number: value.length + 1 }),
    )
    return true
  }

  /** After a move or a removal, keep the keyboard where the person was working. */
  const focusAfter = (index: number, action: 'up' | 'down' | 'remove') => {
    requestAnimationFrame(() => {
      const target =
        action === 'remove'
          ? listRef.current?.querySelector<HTMLElement>(
              `[data-row="${Math.min(index, value.length - 2)}"] [data-action="remove"]`,
            )
          : (listRef.current?.querySelector<HTMLElement>(
              `[data-row="${index}"] [data-action="${action}"]:not(:disabled)`,
            ) ??
            listRef.current?.querySelector<HTMLElement>(
              `[data-row="${index}"] [data-action]:not(:disabled)`,
            ))
      ;(target ?? inputRef.current)?.focus()
    })
  }

  const move = (from: number, to: number) => {
    const next = [...value]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved!)
    onChange(next)
    setAnnouncement(t('moved', { number: to + 1 }))
    focusAfter(to, to < from ? 'up' : 'down')
  }

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index))
    setAnnouncement(t('removed', { number: index + 1 }))
    focusAfter(index, 'remove')
  }

  const preview = previewIndex != null ? items[previewIndex]?.link : undefined

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Input
            ref={inputRef}
            id={id}
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setProblem(null)
            }}
            onPaste={(event) => {
              // A good link pasted into the empty box is added at once; anything else lands in
              // the box as usual, so it can be read and fixed.
              if (draft.trim()) return
              const pasted = event.clipboardData.getData('text')
              if (readVideoLink(pasted).ok) {
                event.preventDefault()
                if (!add(pasted)) setDraft(pasted)
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                if (draft.trim()) add(draft)
              }
            }}
            placeholder={t('placeholder')}
            disabled={disabled}
            // Named by the form's own label when there is one (`id`), else by this.
            aria-label={id ? undefined : t('inputLabel')}
            aria-describedby={
              [problem ? problemId : undefined, ariaDescribedby].filter(Boolean).join(' ') ||
              undefined
            }
            aria-invalid={problem ? true : ariaInvalid}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => add(draft)}
            disabled={disabled || !draft.trim()}
          >
            <Plus aria-hidden="true" />
            {t('add')}
          </Button>
        </div>
        {problem && (
          <p
            id={problemId}
            role="alert"
            className="text-destructive-strong text-copy-14 flex items-start gap-1.5"
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {t(`problem.${problem}`)}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-muted-foreground text-copy-14">{t('empty')}</p>
      ) : (
        <ul ref={listRef} aria-label={t('listLabel')} className="flex flex-col gap-2">
          {items.map(({ url, link }, index) => {
            const number = index + 1
            return (
              // Keyed by position and link: a link appears once (duplicates are refused), and
              // the position keeps two older stored copies of one link apart.
              <li
                key={`${index}-${url}`}
                data-row={index}
                className="flex flex-wrap items-center gap-3 rounded-lg border p-2"
              >
                {link.ok ? (
                  <button
                    type="button"
                    onClick={() => setPreviewIndex(index)}
                    aria-label={t('previewLabel', { number })}
                    className="bg-muted text-muted-foreground focus-visible:ring-focus-ring relative grid aspect-video w-28 shrink-0 place-items-center overflow-hidden rounded-md outline-none focus-visible:ring-2"
                  >
                    {link.thumbnail ? (
                      // A plain <img>: the still is on YouTube's host, and it is decorative —
                      // the card's text names the video.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={link.thumbnail}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover"
                      />
                    ) : null}
                    <span className="bg-overlay text-overlay-foreground relative grid size-8 place-items-center rounded-full">
                      <Play aria-hidden="true" className="size-4" />
                    </span>
                  </button>
                ) : (
                  <span className="bg-muted text-destructive-strong grid aspect-video w-28 shrink-0 place-items-center rounded-md">
                    <CircleAlert aria-hidden="true" className="size-5" />
                  </span>
                )}

                <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1">
                  {link.ok ? (
                    <>
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-label-14">
                          {t(`provider.${link.video.provider}`)}
                        </span>
                        {link.video.hash && <Tag variant="secondary">{t('unlisted')}</Tag>}
                      </span>
                      <span className="text-muted-foreground text-copy-14 truncate">
                        {displayUrl(link.url)}
                      </span>
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="self-start px-0"
                        onClick={() => setPreviewIndex(index)}
                      >
                        {t('preview')}
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="text-label-14 text-destructive-strong">
                        {t('notPlayable')}
                      </span>
                      <span className="text-muted-foreground text-copy-14 truncate">{url}</span>
                      <span className="text-copy-14">{t('notPlayableHelp')}</span>
                    </>
                  )}
                </div>

                <div className="ml-auto flex shrink-0 items-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    data-action="up"
                    onClick={() => move(index, index - 1)}
                    disabled={disabled || index === 0}
                    aria-label={t('moveUp', { number })}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    data-action="down"
                    onClick={() => move(index, index + 1)}
                    disabled={disabled || index === items.length - 1}
                    aria-label={t('moveDown', { number })}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    data-action="remove"
                    onClick={() => remove(index)}
                    disabled={disabled}
                    aria-label={t('remove', { number })}
                    className="hover:text-destructive-strong"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Says what an add, move or removal did, for a screen reader that cannot see it. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <Dialog open={preview?.ok === true} onOpenChange={(open) => !open && setPreviewIndex(null)}>
        {preview?.ok && previewIndex != null && (
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>{t('previewTitle', { number: previewIndex + 1 })}</DialogTitle>
              <DialogDescription>{t('previewDescription')}</DialogDescription>
            </DialogHeader>
            <div className="overflow-hidden rounded-lg border">
              <VideoFrame
                src={preview.embedSrc}
                title={t('previewTitle', { number: previewIndex + 1 })}
                loading="eager"
              />
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

/** The stored link without the scheme and `www.`, which say nothing a person needs. */
function displayUrl(url: string) {
  return url.replace(/^https:\/\/(www\.)?/, '')
}
