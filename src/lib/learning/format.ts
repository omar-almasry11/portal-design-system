// Sessions are scheduled and shown in Eastern Time ("03:00 PM - 03:30 PM").
const TIME_ZONE = 'America/New_York'

/** "Oct 22, 2026" */
export function formatSessionDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(new Date(iso))
}

/** "Wednesday, October 21" */
export function formatSessionDay(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: TIME_ZONE,
  }).format(new Date(iso))
}

/** "03:00 PM - 03:30 PM" */
export function formatSessionTime(startsAt: string, endsAt: string, locale: string) {
  const time = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TIME_ZONE,
  })
  return `${time.format(new Date(startsAt))} - ${time.format(new Date(endsAt))}`
}

/** "October 2026" */
export function formatMonth(month: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T12:00:00Z`))
}

/** The `YYYY-MM` of a session in Eastern Time. */
export function sessionMonth(iso: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    timeZone: TIME_ZONE,
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((part) => part.type === type)?.value
  return `${get('year')}-${get('month')}`
}

/** `YYYY-MM` shifted by whole months. */
export function shiftMonth(month: string, by: number) {
  const [year, monthIndex] = month.split('-').map(Number) as [number, number]
  const date = new Date(Date.UTC(year, monthIndex - 1 + by, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}
