import { addDays, startOfDay, format, differenceInDays } from 'date-fns'

export const FORTNIGHTLY_LIMIT = 48 // hours
export const WARNING_THRESHOLD = 44 // hours — show orange warning

export interface Fortnight {
  start: string   // ISO date
  end: string     // ISO date
  label: string   // e.g. "Apr 14 – Apr 27"
}

/**
 * Given any date, return the fortnight period it belongs to.
 * Australian student visa fortnights are fixed 14-day windows.
 * We use a fixed epoch (Monday 2024-01-01) as anchor.
 */
export function getFortnight(date: Date = new Date()): Fortnight {
  const EPOCH = new Date('2024-01-01') // Known Monday anchor
  const daysSinceEpoch = differenceInDays(startOfDay(date), EPOCH)
  const fortnightIndex = Math.floor(daysSinceEpoch / 14)
  const start = addDays(EPOCH, fortnightIndex * 14)
  const end = addDays(start, 13)

  return {
    start: format(start, 'yyyy-MM-dd'),
    end: format(end, 'yyyy-MM-dd'),
    label: `${format(start, 'MMM d')} – ${format(end, 'MMM d')}`,
  }
}

/**
 * Calculate hours remaining in the 48-hr fortnightly limit
 */
export function getRemainingHours(workedHours: number): {
  remaining: number
  percentage: number
  status: 'safe' | 'warning' | 'over'
} {
  const remaining = Math.max(0, FORTNIGHTLY_LIMIT - workedHours)
  const percentage = Math.min(100, (workedHours / FORTNIGHTLY_LIMIT) * 100)

  let status: 'safe' | 'warning' | 'over' = 'safe'
  if (workedHours >= FORTNIGHTLY_LIMIT) status = 'over'
  else if (workedHours >= WARNING_THRESHOLD) status = 'warning'

  return { remaining, percentage, status }
}

/**
 * Calculate hours between two time strings "HH:MM"
 */
export function calcShiftHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number)
  const [eh, em] = endTime.split(':').map(Number)
  const startMins = sh * 60 + sm
  const endMins = eh * 60 + em
  return Math.max(0, (endMins - startMins) / 60)
}
