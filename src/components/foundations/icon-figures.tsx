'use client'

import { ArrowRight, Download, Mail, MapPin, Search, Trash2 } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { MorphButtonIcon } from '@/components/ui/morph-button-icon'
import { MorphExpandIcon, MorphStateIcon } from '@/components/ui/morph-expand-icon'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronsUpDown,
  MessageSquarePlus,
  MessageSquareText,
  Minus,
  Pencil,
  Save,
  UserPen,
  type IconNode,
} from '@/lib/icons/lucide-icon-data'

/*
 * Live examples for Foundations › Icons. Every example is the real component (`Button`,
 * `MorphButtonIcon`, `MorphStateIcon`, `MorphExpandIcon`) with the icon pairs the portal uses,
 * so the page shows the same motion a member sees. Frames and captions use the `ds-*`
 * documentation styles in `.storybook/preview.css`.
 */

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="sb-unstyled ds-figure" aria-label={label}>
      <div className="ds-figure-stage">{children}</div>
    </figure>
  )
}

function Example({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="ds-icon-example">
      <div className="ds-icon-example-stage">{children}</div>
      <p className="ds-icon-caption">{caption}</p>
    </div>
  )
}

/* ------------------------------------------------------------ Using icons */

const SIZES = [
  { className: 'size-3.5', px: 14, use: 'Inside a tag or beside 12px text' },
  { className: 'size-4', px: 16, use: 'Beside 14px text; compact buttons' },
  { className: 'size-5', px: 20, use: 'Default buttons; beside 16px text' },
  { className: 'size-6', px: 24, use: 'On its own: a tile, an empty state' },
]

/** The four icon sizes in use, each at its real size with what it is for. */
export function IconSizesFigure() {
  return (
    <Figure label="Icon sizes">
      <div className="ds-icon-row">
        {SIZES.map((size) => (
          <div key={size.className} className="ds-icon-size">
            <span className="ds-icon-size-stage">
              <MapPin className={`${size.className} text-foreground`} aria-hidden="true" />
            </span>
            <code>{size.className}</code>
            <span className="ds-icon-caption">
              {size.px}px · {size.use}
            </span>
          </div>
        ))}
      </div>
    </Figure>
  )
}

/** An icon takes the colour of the text role around it; it never has a colour of its own. */
export function IconColourFigure() {
  return (
    <Figure label="Icons take the text colour">
      <div className="ds-icon-row">
        <Example caption="text-foreground">
          <span className="text-foreground text-copy-16 inline-flex items-center gap-2">
            <Mail className="size-5" aria-hidden="true" />
            Email the agency
          </span>
        </Example>
        <Example caption="text-foreground-secondary">
          <span className="text-foreground-secondary text-copy-14 inline-flex items-center gap-2">
            <MapPin className="size-4" aria-hidden="true" />
            Toronto, Canada
          </span>
        </Example>
        <Example caption="text-action-ink">
          <span className="text-action-ink text-button-14 inline-flex items-center gap-2">
            View all offers
            <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </Example>
        <Example caption="text-destructive-strong">
          <span className="text-destructive-strong text-button-14 inline-flex items-center gap-2">
            <Trash2 className="size-4" aria-hidden="true" />
            Remove
          </span>
        </Example>
      </div>
    </Figure>
  )
}

/** An icon beside its label is decorative; an icon alone needs a name. */
export function IconNamingFigure() {
  return (
    <Figure label="Naming icon buttons">
      <div className="ds-icon-row">
        <Example caption="With a label: the icon is hidden from screen readers">
          <Button variant="secondary" size="sm">
            <Download aria-hidden="true" />
            Download report
          </Button>
        </Example>
        <Example caption='Icon only: the button carries aria-label="Search"'>
          <Button variant="outline" size="icon" aria-label="Search">
            <Search aria-hidden="true" />
          </Button>
        </Example>
      </div>
    </Figure>
  )
}

/* --------------------------------------------------------- Morphing icons */

function Pair({ from, to, caption }: { from: IconNode; to: IconNode; caption: string }) {
  return (
    <div className="ds-icon-pair">
      <span className="ds-icon-pair-stage text-foreground">
        <MorphStateIcon icon={from} size={24} prefersReducedMotion />
        <ArrowRight className="text-foreground-tertiary size-4" aria-hidden="true" />
        <MorphStateIcon icon={to} size={24} prefersReducedMotion />
      </span>
      <span className="ds-icon-caption">{caption}</span>
    </div>
  )
}

/** Every icon pair the portal morphs between, at rest and in its second state. */
export function MorphPairsFigure() {
  return (
    <Figure label="The icon pairs in use">
      <div className="ds-icon-row">
        <Pair from={Pencil} to={UserPen} caption="Edit profile, on hover or focus" />
        <Pair
          from={MessageSquareText}
          to={MessageSquarePlus}
          caption="Create update, on hover or focus"
        />
        <Pair from={Save} to={Check} caption="Save, once the save succeeds" />
        <Pair from={ChevronDown} to={Minus} caption="Expand, while open" />
        <Pair from={ChevronsUpDown} to={ArrowUp} caption="Sort, ascending" />
        <Pair from={ArrowUp} to={ArrowDown} caption="Sort, descending" />
      </div>
    </Figure>
  )
}

/** Hover or focus a button: the icon previews what the action does. */
export function HoverMorphFigure() {
  return (
    <Figure label="Icons that morph on hover or focus">
      <div className="ds-icon-row">
        <Example caption="Pencil becomes a person being edited">
          <Button variant="secondary">
            <MorphButtonIcon icon={Pencil} activeIcon={UserPen} size={20} className="size-5" />
            Edit profile
          </Button>
        </Example>
        <Example caption="A message becomes a new message">
          <Button variant="secondary">
            <MorphButtonIcon
              icon={MessageSquareText}
              activeIcon={MessageSquarePlus}
              size={20}
              className="size-5"
            />
            Create update
          </Button>
        </Example>
      </div>
    </Figure>
  )
}

/** Press Save: the disk becomes a tick when the save succeeds, then returns. */
export function SaveMorphFigure() {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 2000)
    return () => window.clearTimeout(timer)
  }, [saved])

  return (
    <Figure label="An icon that confirms a result">
      <Example caption={saved ? 'Saved: the disk is now a tick' : 'Press the button to save'}>
        <Button size="sm" onClick={() => setSaved(true)} aria-disabled={saved || undefined}>
          <MorphStateIcon icon={saved ? Check : Save} size={16} className="size-4" />
          Save changes
        </Button>
      </Example>
    </Figure>
  )
}

const SORTS = [
  { icon: ChevronsUpDown, label: 'Not sorted' },
  { icon: ArrowUp, label: 'Ascending' },
  { icon: ArrowDown, label: 'Descending' },
]

/** Press each control: the icon follows the state it reports. */
export function StateMorphFigure() {
  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState(0)
  const current = SORTS[sort] ?? SORTS[0]!

  return (
    <Figure label="Icons that follow a state">
      <div className="ds-icon-row">
        <Example caption={open ? 'Open: the chevron flattens to a dash' : 'Closed: a chevron'}>
          <Button
            variant="outline"
            size="sm"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Partner programs
            <MorphExpandIcon expanded={open} />
          </Button>
        </Example>
        <Example caption={`Sort: ${current.label}`}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSort((value) => (value + 1) % SORTS.length)}
          >
            Company
            <MorphStateIcon icon={current.icon} size={14} />
          </Button>
        </Example>
      </div>
    </Figure>
  )
}
