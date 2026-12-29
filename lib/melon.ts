import type { DateRange, ISODate, MelonObservation, MelonObservationWithMetrics } from '@/lib/types'

const DAY_MS = 86_400_000
const AVERAGE_DAYS = 7

const signedPeople = new Intl.NumberFormat('ko-KR', { signDisplay: 'exceptZero', maximumFractionDigits: 0 })
const signedRate = new Intl.NumberFormat('ko-KR', { signDisplay: 'exceptZero', minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatMelonChange(value: number) {
  return `${signedPeople.format(value)}명`
}

export function formatMelonChangeRate(value: number) {
  return `${signedRate.format(value)}%`
}

function isCalendarDate(date: ISODate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const timestamp = Date.parse(date)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date
}

export function getAnalysisRangeError({ start, end }: DateRange, limits: DateRange) {
  if (!start || !end) return '시작일과 종료일을 모두 입력하세요.'
  if (!isCalendarDate(start) || !isCalendarDate(end)) return '유효한 날짜를 입력하세요.'
  if (start > end) return '시작일은 종료일과 같거나 앞서야 합니다.'
  if (start < limits.start || end > limits.end) return '조회 기간 안에서 날짜를 선택하세요.'
  return null
}

export function getInclusiveDayCount({ start, end }: DateRange) {
  return (Date.parse(end) - Date.parse(start)) / DAY_MS + 1
}

export function getDateAtFraction(range: DateRange, fraction: number): ISODate {
  const offset = Math.round(Math.max(0, Math.min(fraction, 1)) * (getInclusiveDayCount(range) - 1))
  return new Date(Date.parse(range.start) + offset * DAY_MS).toISOString().slice(0, 10)
}

export function summarizeMelonRange(observations: readonly MelonObservationWithMetrics[], range: DateRange) {
  const first = observations.find(({ date }) => date === range.start)
  const last = observations.find(({ date }) => date === range.end)
  const startUsers = first?.dailyUsers ?? null
  const endUsers = last?.dailyUsers ?? null
  const totalDays = getInclusiveDayCount(range)
  const singleDay = totalDays === 1
  const change = singleDay
    ? first?.dailyChange ?? null
    : startUsers !== null && endUsers !== null ? endUsers - startUsers : null

  return {
    singleDay,
    startUsers,
    endUsers,
    previousUsers: singleDay && startUsers !== null && change !== null ? startUsers - change : null,
    change,
    changeRate: singleDay ? first?.dailyChangeRate ?? null : null,
    totalDays,
    observedDays: observations.filter(({ date, dailyUsers }) =>
      date >= range.start && date <= range.end && dailyUsers !== null,
    ).length,
  }
}

export function getMelonSeriesSegments(
  observations: readonly MelonObservationWithMetrics[],
  metric: 'dailyUsers' | 'sevenDayAverage' | 'rank',
) {
  const segments: { date: ISODate; value: number }[][] = []
  let previousDay = 0
  let segment: { date: ISODate; value: number }[] | undefined

  for (const observation of observations) {
    const value = observation[metric]
    if (value === null) {
      segment = undefined
      continue
    }

    const day = Date.parse(observation.date)
    if (!segment || day - previousDay !== DAY_MS) {
      segment = []
      segments.push(segment)
    }
    segment.push({ date: observation.date, value })
    previousDay = day
  }

  return segments
}

export function calculateMelonMetrics(observations: readonly MelonObservation[]): MelonObservationWithMetrics[] {
  const observationsBySource = new Map<string, Map<number, MelonObservation>>()
  for (const observation of observations) {
    let source = observationsBySource.get(observation.sourceId)
    if (!source) {
      source = new Map()
      observationsBySource.set(observation.sourceId, source)
    }

    // These are Korean calendar date labels. UTC midnight is used only as a day index.
    const day = Date.parse(observation.date)
    if (!source.has(day)) source.set(day, observation)
  }

  const calculated: MelonObservationWithMetrics[] = []
  for (const source of observationsBySource.values()) {
    for (const [day, observation] of source) {
      const today = observation.dailyUsers
      const yesterday = source.get(day - DAY_MS)?.dailyUsers ?? null
      const dailyChange = today !== null && yesterday !== null ? today - yesterday : null
      const dailyChangeRate =
        dailyChange !== null && yesterday !== null && yesterday !== 0 ? (dailyChange / yesterday) * 100 : null

      let sevenDayAverage: number | null = null
      if (today !== null) {
        let total = today
        let days = 1
        for (; days < AVERAGE_DAYS; days++) {
          const count = source.get(day - days * DAY_MS)?.dailyUsers
          if (count == null) break
          total += count
        }
        if (days === AVERAGE_DAYS) sevenDayAverage = total / AVERAGE_DAYS
      }

      calculated.push({ ...observation, dailyChange, dailyChangeRate, sevenDayAverage })
    }
  }

  return calculated.sort((a, b) => a.date.localeCompare(b.date))
}
