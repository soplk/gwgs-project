import { activities } from '@/data/activities'
import { artists, periodSummaries } from '@/data/artists'
import { performances } from '@/data/performances'
import type {
  Activity,
  ActivityCategory,
  Artist,
  ArtistPerformance,
  ISODate,
  MelonObservation,
  PeriodId,
  PeriodOption,
} from '@/lib/types'

export const periodOptions: PeriodOption[] = [
  { id: 'all', label: '전체 기간' },
  { id: '2025-03', label: '2025년 3월' },
  { id: '2025-02', label: '2025년 2월' },
]

export type CategoryFilter = 'all' | ActivityCategory

const DAY = 86_400_000
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export function toTime(date: ISODate) {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function formatDate(date: ISODate | null | undefined) {
  if (!date) return '미확인'
  return date.replaceAll('-', '.')
}

export function formatMonthDay(date: ISODate) {
  return date.slice(5).replace('-', '.')
}

export function weekday(date: ISODate) {
  return WEEKDAYS[new Date(toTime(date)).getUTCDay()]
}

export function formatNumber(value: number | null | undefined, unit = '') {
  if (value === null || value === undefined) return '미확인'
  return `${value.toLocaleString('ko-KR')}${unit}`
}

export function normalizeQuery(value: string) {
  return value.toLowerCase().replace(/\s+/g, '')
}

export function searchArtists(query: string): Artist[] {
  const q = normalizeQuery(query)
  if (!q) return artists
  return artists.filter((artist) =>
    [artist.nameKo, artist.nameEn, ...artist.searchAliases].some((name) => normalizeQuery(name).includes(q)),
  )
}

export function getArtist(id: string) {
  return artists.find((artist) => artist.id === id) ?? artists[0]
}

export function getPerformance(artistId: string): ArtistPerformance {
  return (
    performances.find((p) => p.artistId === artistId) ?? {
      artistId,
      melon: null,
      youtube: null,
      albums: null,
      concerts: null,
    }
  )
}

export function getPeriodSummary(artistId: string, period: PeriodId) {
  return periodSummaries[artistId]?.[period] ?? null
}

export function isInPeriod(date: ISODate, period: PeriodId) {
  return period === 'all' || date.startsWith(period)
}

function lastDayOfMonth(period: Exclude<PeriodId, 'all'>) {
  const [y, m] = period.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

export function getPeriodRange(period: PeriodId, artist: Artist): { start: ISODate; end: ISODate } {
  if (period === 'all') return artist.coverage ?? { start: '2025-02-01', end: '2025-03-31' }
  return { start: `${period}-01`, end: `${period}-${String(lastDayOfMonth(period)).padStart(2, '0')}` }
}

export function getActivities(artistId: string, period: PeriodId) {
  return activities
    .filter((a) => a.artistId === artistId && isInPeriod(a.date, period))
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
}

export function filterByCategory(list: Activity[], category: CategoryFilter) {
  return category === 'all' ? list : list.filter((a) => a.category === category)
}

export function groupByMonth(list: Activity[]) {
  const groups: { key: string; label: string; items: Activity[] }[] = []
  for (const activity of list) {
    const key = activity.date.slice(0, 7)
    let group = groups.find((g) => g.key === key)
    if (!group) {
      const [y, m] = key.split('-')
      group = { key, label: `${y}년 ${Number(m)}월`, items: [] }
      groups.push(group)
    }
    group.items.push(activity)
  }
  return groups
}

export function getAdjacentObservations(date: ISODate, observations: MelonObservation[]) {
  const t = toTime(date)
  const sorted = [...observations].sort((a, b) => a.date.localeCompare(b.date))
  const before = [...sorted].reverse().find((o) => toTime(o.date) <= t) ?? null
  const after = sorted.find((o) => toTime(o.date) > t) ?? null
  return { before, after, daysAfter: after ? Math.round((toTime(after.date) - t) / DAY) : null }
}

export function median(values: number[]) {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}
