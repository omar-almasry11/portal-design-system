'use client'

import type { CSSProperties } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'

import { cn } from '@/lib/utils'

export type CalendarEvent = {
  id: string
  title: string
  start: string
  end?: string
  allDay?: boolean
  /** Category color — resolved by the server, not computed here. Defaults to `primary`. */
  color?: string
  url?: string
}

// Brand-token overrides for FullCalendar's CSS variables (v6 injects its own base styles).
const fcTheme: CSSProperties = {
  '--fc-button-bg-color': 'var(--primary)',
  '--fc-button-border-color': 'var(--primary)',
  '--fc-button-text-color': 'var(--primary-foreground)',
  '--fc-button-hover-bg-color': 'var(--action-hover)',
  '--fc-button-hover-border-color': 'var(--action-hover)',
  '--fc-button-active-bg-color': 'var(--action-active)',
  '--fc-button-active-border-color': 'var(--action-active)',
  '--fc-event-bg-color': 'var(--primary)',
  '--fc-event-text-color': 'var(--primary-foreground)',
  '--fc-event-border-color': 'var(--primary)',
  '--fc-today-bg-color': 'var(--secondary)',
  '--fc-border-color': 'var(--border)',
  '--fc-page-bg-color': 'var(--card)',
} as CSSProperties

/**
 * One calendar for every date-indexed page (events / training / marketing).
 * Events + their category `color` come from the server; this only renders.
 */
export function EventCalendar({
  events,
  initialView = 'dayGridMonth',
  onEventClick,
  className,
}: {
  events: CalendarEvent[]
  initialView?: 'dayGridMonth' | 'dayGridWeek'
  onEventClick?: (id: string) => void
  className?: string
}) {
  return (
    <div className={cn('text-copy-14', className)} style={fcTheme}>
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView={initialView}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,dayGridWeek',
        }}
        events={events}
        height="auto"
        eventClick={(info) => {
          if (onEventClick) {
            info.jsEvent.preventDefault()
            onEventClick(info.event.id)
          }
        }}
      />
    </div>
  )
}
