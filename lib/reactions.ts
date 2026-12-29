import { publicReactionData } from '@/data/reactions'
import { shiftDate, type ContextWindow } from '@/lib/diary'
import type { DateRange, ISODate, ReactionData, ReactionOriginal, ReactionSourceType, ReactionSurvey } from '@/lib/types'

export interface ReactionFilter {
  source: 'all' | ReactionSourceType
  topic: string | null
}

export const defaultReactionFilter: ReactionFilter = { source: 'all', topic: null }

type ReactionTiming = 'before-rise' | 'after-rise' | 'same-day-unconfirmed' | 'unknown'

export const reactionTimingLabels: Partial<Record<ReactionTiming, string>> = {
  'after-rise': '사후 반응',
  'same-day-unconfirmed': '선후 미확인',
}

function getTiming(publishedAt: ISODate, observedRiseDate: ISODate | null): ReactionTiming {
  if (observedRiseDate === null) return 'unknown'
  if (publishedAt === observedRiseDate) return 'same-day-unconfirmed'
  return publishedAt > observedRiseDate ? 'after-rise' : 'before-rise'
}

function coversRange(surveys: readonly ReactionSurvey[], range: DateRange) {
  let nextDate = range.start
  const sorted = [...surveys].sort((a, b) => a.range.start.localeCompare(b.range.start))
  for (const survey of sorted) {
    if (survey.range.start > nextDate) return false
    if (survey.range.end >= range.end) return true
    if (survey.range.end >= nextDate) nextDate = shiftDate(survey.range.end, 1)
  }
  return false
}

function getSurveyCoverage(surveys: readonly ReactionSurvey[], range: DateRange) {
  const records = surveys.filter((survey) => survey.range.start <= range.end && survey.range.end >= range.start)
  const byPlatform = new Map<string, ReactionSurvey[]>()
  for (const record of records) {
    const entries = byPlatform.get(record.platform) ?? []
    entries.push(record)
    byPlatform.set(record.platform, entries)
  }
  const platforms = Array.from(byPlatform, ([platform, entries]) => ({
    platform,
    sourceType: entries[0].sourceType,
    fullySurveyed: coversRange(entries, range),
  }))

  const status = records.length === 0 ? 'not-surveyed'
    : platforms.every(({ fullySurveyed }) => fullySurveyed) ? 'surveyed'
    : 'partially-surveyed'

  return { status, records, platforms } as const
}

export function summarizeReactions(originals: readonly ReactionOriginal[]) {
  const seen = new Set<string>()
  const platforms = new Set<string>()
  const topics = new Map<string, { originalCount: number; platforms: Set<string> }>()

  for (const post of originals) {
    if (seen.has(post.id)) continue
    seen.add(post.id)
    platforms.add(post.platform)
    for (const topic of new Set(post.topics)) {
      const counts = topics.get(topic) ?? { originalCount: 0, platforms: new Set<string>() }
      counts.originalCount += 1
      counts.platforms.add(post.platform)
      topics.set(topic, counts)
    }
  }

  return {
    originalCount: seen.size,
    platformCount: platforms.size,
    topics: Array.from(topics, ([topic, counts]) => ({
      topic,
      originalCount: counts.originalCount,
      platformCount: counts.platforms.size,
    })),
  }
}

export function getReactionContext(
  { artistId, songId, windows, observedRiseDate = null }: {
    artistId: string
    songId: string
    windows: readonly ContextWindow[]
    observedRiseDate?: ISODate | null
  },
  data: ReactionData = publicReactionData,
) {
  const originals = new Map<string, ReactionOriginal & { publishedAt: ISODate }>()
  for (const post of data.posts) {
    if (post.kind !== 'original' || post.artistId !== artistId || post.songId !== songId) continue
    if (post.publishedAt === null || originals.has(post.id)) continue
    originals.set(post.id, { ...post, publishedAt: post.publishedAt })
  }

  const datedOriginals = Array.from(originals.values())
  const surveys = data.surveys.filter((survey) => survey.artistId === artistId && survey.songId === songId)
  const groups = windows.map((window) => {
    const items = datedOriginals
      .filter(({ publishedAt }) => publishedAt >= window.range.start && publishedAt <= window.range.end)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id))
      .map((post) => ({ ...post, timing: getTiming(post.publishedAt, observedRiseDate) }))

    return { ...window, items, survey: getSurveyCoverage(surveys, window.range) }
  })

  return { groups, totals: summarizeReactions(groups.flatMap((group) => group.items)) }
}

export type ReactionContext = ReturnType<typeof getReactionContext>

export function filterReactionContext(context: ReactionContext, filter: ReactionFilter) {
  const groups = context.groups.map((group) => ({
    ...group,
    items: group.items.filter((post) =>
      (filter.source === 'all' || post.sourceType === filter.source)
      && (filter.topic === null || post.topics.includes(filter.topic)),
    ),
    survey: filter.source === 'all' ? group.survey : getSurveyCoverage(
      group.survey.records.filter((record) => record.sourceType === filter.source), group.range,
    ),
  }))
  const items = groups.flatMap((group) => group.items)
  return { groups, items, totals: summarizeReactions(items) }
}
