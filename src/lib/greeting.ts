/** The greetings the home page can say, by their key in the `Home.greeting` catalogue. */
export const GREETING_KEYS = [
  'christmas',
  'newYear',
  'valentines',
  'halloween',
  'morning',
  'afternoon',
  'evening',
] as const

export type GreetingKey = (typeof GREETING_KEYS)[number]

/**
 * The days that have their own greeting, as month (1-12) and day: Christmas, New Year's Eve
 * and Day, Valentine's Day and Halloween.
 */
const HOLIDAYS: { month: number; day: number; key: GreetingKey }[] = [
  { month: 12, day: 25, key: 'christmas' },
  { month: 12, day: 31, key: 'newYear' },
  { month: 1, day: 1, key: 'newYear' },
  { month: 2, day: 14, key: 'valentines' },
  { month: 10, day: 31, key: 'halloween' },
]

/**
 * The greeting for a moment, read in the reader's own time zone: a holiday on its day, otherwise
 * the time of day (before noon morning, before 6 pm afternoon, then evening). It depends only on the reader's clock, so the browser decides it, never the server.
 */
export function greetingFor(now: Date): GreetingKey {
  const month = now.getMonth() + 1
  const day = now.getDate()
  const holiday = HOLIDAYS.find((entry) => entry.month === month && entry.day === day)
  if (holiday) return holiday.key

  const hour = now.getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}
