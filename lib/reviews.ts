import { manualReviews } from '@/data/reviews'
import type { ContextActivityGroup, ContextDays } from '@/lib/diary'
import type { ReactionContext } from '@/lib/reactions'
import type { DateRange, EvidencePerspective, ISODate, MelonObservationWithMetrics } from '@/lib/types'

export const reviewSections = [
  { id: 'observations', label: '관찰 사실' },
  { id: 'explanations', label: '가능한 설명' },
  { id: 'alternatives', label: '반대 근거·대안' },
  { id: 'followUp', label: '추가 확인' },
] as const

type ReviewSection = (typeof reviewSections)[number]['id']

type EvidenceRef =
  | { kind: 'activity' | 'reaction'; id: string }
  | { kind: 'observation'; date: ISODate; sourceId: string }

interface ReviewSentence {
  text: string
  evidence: readonly EvidenceRef[]
}

interface ReviewScope {
  songId: string
  range: DateRange
  contextDays: ContextDays
  perspective: EvidencePerspective
}

export interface ManualReview extends ReviewScope {
  sections: Readonly<Record<ReviewSection, readonly ReviewSentence[]>>
}

interface ReviewSources {
  activityGroups: readonly ContextActivityGroup[]
  reactions: ReactionContext
  observations: readonly MelonObservationWithMetrics[]
}

function resolveEvidence(ref: EvidenceRef, { activityGroups, reactions, observations }: ReviewSources) {
  if (ref.kind === 'observation') {
    const item = observations.find(({ date, sourceId }) => date === ref.date && sourceId === ref.sourceId)
    return item ? { kind: ref.kind, item } as const : null
  }
  if (ref.kind === 'activity') {
    const item = activityGroups.flatMap(({ items }) => items).find(({ id }) => id === ref.id)
    return item ? { kind: ref.kind, item } as const : null
  }
  const item = reactions.groups.flatMap(({ items }) => items).find(({ id }) => id === ref.id)
  return item ? { kind: ref.kind, item } as const : null
}

export function getManualReview(
  scope: ReviewScope | null,
  sources: ReviewSources,
  reviews: readonly ManualReview[] = manualReviews,
) {
  if (!scope) return null
  const review = reviews.find((candidate) =>
    candidate.songId === scope.songId && candidate.contextDays === scope.contextDays
    && candidate.perspective === scope.perspective
    && candidate.range.start === scope.range.start && candidate.range.end === scope.range.end,
  )
  if (!review) return null

  const sections = reviewSections.map(({ id, label }) => ({
    id,
    label,
    sentences: review.sections[id].map((sentence) => {
      const references = sentence.evidence.map((ref) => resolveEvidence(ref, sources))
      const evidence = references.filter((reference) => reference !== null)
      const needsReview = evidence.length !== references.length || (id !== 'followUp' && evidence.length === 0)
      // A post inside the comparison window does not establish that it preceded the rise.
      const hasUnclearTiming = id === 'explanations' && evidence.some((source) =>
        source.kind === 'reaction' && (source.item.timing !== 'before-rise' || source.item.publishedAt >= scope.range.start),
      )
      return { evidence, needsReview, hasUnclearTiming, text: needsReview || hasUnclearTiming ? null : sentence.text }
    }),
  }))

  return {
    sections,
    needsReview: sections.some(({ sentences }) => sentences.some(({ needsReview, hasUnclearTiming }) => needsReview || hasUnclearTiming)),
  }
}
