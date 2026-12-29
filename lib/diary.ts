import { activities } from '@/data/activities'
import { artists } from '@/data/artists'
import { melonObservationsBySong } from '@/data/melon-observations'
import { performances } from '@/data/performances'
import { songs } from '@/data/songs'
import { calculateMelonMetrics } from '@/lib/melon'
import type {
  Activity,
  ActivityCategory,
  Artist,
  ArtistPerformance,
  DateRange,
  ISODate,
  MelonObservation,
  MonthId,
  PeriodId,
  PeriodOption,
  Song,
} from '@/lib/types'

export type CategoryFilter = 'all' | ActivityCategory

export const contextDayOptions = [1, 3, 7] as const
export type ContextDays = (typeof contextDayOptions)[number]
export const DEFAULT_CONTEXT_DAYS: ContextDays = 3

export type ContextWindow = { key: 'all' | 'before' | 'during' | 'after'; range: DateRange }
export type ContextActivityGroup = ContextWindow & { items: Activity[] }
export const contextLabels = { all: '조회 기간 전체', before: '구간 전', during: '구간 중', after: '구간 후' }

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

export function formatDateRange({ start, end }: DateRange) {
  return start === end ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`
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

export function getSongs(artistId: string): Song[] {
  return songs.filter((song) => song.artistId === artistId)
}

function getSong(artistId: string, songId?: string | null) {
  return songs.find(
    (song) => song.artistId === artistId && (songId === undefined || song.id === songId),
  )
}

export function getPerformance(artistId: string, songId?: string | null): ArtistPerformance {
  const performance = performances.find((entry) => entry.artistId === artistId)
  const song = getSong(artistId, songId)
  const observations = song ? melonObservationsBySong[song.id] : undefined
  const sourceId = observations?.[0]?.sourceId

  return {
    artistId,
    melon: song && observations && sourceId
      ? { song: song.title, observations: calculateMelonMetrics(observations.filter((entry) => entry.sourceId === sourceId)) }
      : null,
    youtube: performance?.youtube ?? null,
    albums: performance?.albums ?? null,
    concerts: performance?.concerts ?? null,
  }
}

export function getPeriodSummary(artistId: string, period: PeriodId, songId?: string | null) {
  return getSong(artistId, songId)?.periodSummaries[period] ?? null
}

export function isInPeriod(date: ISODate, period: PeriodId) {
  return period === 'all' || date.startsWith(period)
}

export function shiftDate(date: ISODate, days: number): ISODate {
  return new Date(toTime(date) + days * DAY).toISOString().slice(0, 10)
}

export function getContextWindows(
  period: DateRange,
  analysisRange: DateRange | null,
  contextDays: ContextDays = DEFAULT_CONTEXT_DAYS,
): ContextWindow[] {
  if (!analysisRange) return [{ key: 'all', range: period }]

  const { start, end } = analysisRange
  return [
    { key: 'before', range: { start: shiftDate(start, -contextDays), end: shiftDate(start, -1) } },
    { key: 'during', range: analysisRange },
    { key: 'after', range: { start: shiftDate(end, 1), end: shiftDate(end, contextDays) } },
  ]
}

function compareActivities(a: Activity, b: Activity) {
  return a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)
}

export function groupActivitiesByContext(list: readonly Activity[], windows: readonly ContextWindow[]): ContextActivityGroup[] {
  return windows.map(({ key, range }) => ({
    key,
    range,
    items: list.filter(({ date }) => date >= range.start && date <= range.end).sort(compareActivities),
  }))
}

export function getPeriodOptions(activities: readonly Activity[], observations: readonly MelonObservation[]): PeriodOption[] {
  const months = new Set<MonthId>()
  for (const { date } of [...activities, ...observations]) {
    months.add(date.slice(0, 7) as MonthId)
  }

  return [
    { id: 'all', label: '전체 기간' },
    ...Array.from(months).sort().reverse().map((id) => {
      const [year, month] = id.split('-')
      return { id, label: `${year}년 ${Number(month)}월` }
    }),
  ]
}

function lastDayOfMonth(period: MonthId) {
  const [y, m] = period.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

export function getPeriodRange(period: PeriodId, artist: Artist, songId?: string | null): { start: ISODate; end: ISODate } {
  if (period === 'all') {
    return getSong(artist.id, songId)?.coverage ?? artist.coverage ?? { start: '2025-02-01', end: '2025-03-31' }
  }
  return { start: `${period}-01`, end: `${period}-${String(lastDayOfMonth(period)).padStart(2, '0')}` }
}

export function getActivities(artistId: string, period: PeriodId, songId?: string | null) {
  const selectedSongId = getSong(artistId, songId)?.id
  return activities
    .filter((activity) =>
      activity.artistId === artistId &&
      (activity.songId === null || activity.songId === selectedSongId) &&
      isInPeriod(activity.date, period),
    )
    .sort(compareActivities)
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
  const sorted = observations.filter((observation) => observation.status === 'charted')
    .sort((a, b) => a.date.localeCompare(b.date))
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
