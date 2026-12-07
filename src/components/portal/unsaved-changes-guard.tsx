'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { ConfirmDialog } from './confirm-dialog'

type LeaveAction = () => void

/**
 * Whether `url` is still this page: the same path and query, so only the `#fragment` differs.
 * Moving to a section of the form (the section rail, a link in the error summary, the browser's
 * Back between two sections) is not leaving.
 */
function isSamePage(url: string | URL, current: Location | URL): boolean {
  const target = new URL(url, current.href)
  return (
    target.origin === current.origin &&
    target.pathname === current.pathname &&
    target.search === current.search
  )
}

/**
 * The link a click would follow away from this page, or null when the click stays (a `#section`
 * link), opens elsewhere (a new tab, a download, a modified click) or is already handled.
 */
function leavingLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!(anchor instanceof HTMLAnchorElement)) return null
  if (anchor.hasAttribute('download')) return null
  if (anchor.target && anchor.target !== '_self') return null
  return isSamePage(anchor.href, window.location) ? null : anchor
}

/**
 * Asks before the member leaves a form with unsaved changes, while `enabled`, with
 * `ConfirmDialog`, so a long form's work is not lost on navigation.
 *
 * - **A link away** (the menus, a `<Link>`, a plain `<a>`): the click is caught before Next.js
 *   sees it, so nothing changes until the member chooses. "Discard" then clicks the same link
 *   again, which Next.js or the browser follows as usual. Catching the click, not
 *   `history.pushState`, matters: the App Router draws the next page before it updates the
 *   address, so holding the address only left the old address over the new page.
 * - **Closing or reloading the tab, or typing an address:** the browser's own prompt
 *   (`beforeunload`).
 * - **Back and Forward to another page** (`popstate`).
 * - **`requestLeave`**, for the form's own Cancel and Back links.
 *
 * Staying on the page is never asked about: a `#section` link (which Chrome also reports as
 * `popstate`) passes straight through (`isSamePage`).
 */
export function UnsavedChangesGuard({
  enabled,
  children,
}: {
  enabled: boolean
  children: (requestLeave: (action: LeaveAction) => void) => ReactNode
}) {
  const t = useTranslations('Primitives.unsavedChanges')
  const [open, setOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState<LeaveAction | null>(null)
  const enabledRef = useRef(enabled)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  const requestLeave = useCallback(
    (action: LeaveAction) => {
      if (!enabled) {
        action()
        return
      }
      setPendingAction(() => action)
      setOpen(true)
    },
    [enabled],
  )

  const confirmLeave = useCallback(() => {
    const action = pendingAction
    setPendingAction(null)
    setOpen(false)
    enabledRef.current = false
    action?.()
  }, [pendingAction])

  const cancelLeave = useCallback(() => {
    setPendingAction(null)
    setOpen(false)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      // Not after "Discard": the member already chose to leave.
      if (!enabledRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    // Capture phase on the window: before React's own listeners, so a `<Link>` never starts
    // its navigation.
    const onClick = (event: MouseEvent) => {
      if (!enabledRef.current) return
      const anchor = leavingLink(event)
      if (!anchor) return
      event.preventDefault()
      event.stopPropagation()
      setPendingAction(() => () => anchor.click())
      setOpen(true)
    }

    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    // Where the page is, so a `popstate` can tell a move between sections of this page (a
    // `#fragment` link, which Chrome reports as `popstate`) from going back to another page.
    let current = new URL(window.location.href)

    const onPopState = () => {
      if (!enabledRef.current) return
      if (isSamePage(window.location.href, current)) {
        current = new URL(window.location.href)
        return
      }
      window.history.go(1)
      setPendingAction(() => () => {
        enabledRef.current = false
        window.history.go(-1)
      })
      setOpen(true)
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [enabled])

  return (
    <>
      {children(requestLeave)}
      <ConfirmDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) cancelLeave()
        }}
        tone="destructive"
        title={t('title')}
        description={t('description')}
        cancelLabel={t('keepEditing')}
        confirmLabel={t('discard')}
        onConfirm={confirmLeave}
      />
    </>
  )
}
