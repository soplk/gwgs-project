import { ArrowUpRight } from 'lucide-react'
import { ActivityDetail } from '@/components/activity-detail'
import { ReviewPanel } from '@/components/review-panel'
import { statusLabels } from '@/data/activities'
import { contextLabels, formatDate, formatDateRange, type ContextActivityGroup, type ContextDays } from '@/lib/diary'
import { getPerspectiveEvidence } from '@/lib/perspectives'
import { reactionTimingLabels, type ReactionContext } from '@/lib/reactions'
import { getManualReview } from '@/lib/reviews'
import type { DateRange, EvidencePerspective, MelonObservationWithMetrics } from '@/lib/types'
import { cn } from '@/lib/utils'

const options: readonly { id: EvidencePerspective; label: string; question: string }[] = [
  { id: 'activity-strategy', label: '활동 전략', question: '어떤 활동이 언제, 어떤 경로로 공개됐나요?' },
  { id: 'listening-motivation', label: '청취 동기', question: '작성자가 직접 밝힌 청취 행동과 계기는 무엇인가요?' },
  { id: 'artist-competitiveness', label: '아티스트 경쟁력', question: '곡과 무대의 어떤 특성에 반응했나요?' },
]

export function PerspectivePanel({ songId, perspective, onChange, analysisRange, contextDays, periodRange, activityGroups, reactions, melonObservations }: {
  songId: string
  perspective: EvidencePerspective
  onChange: (perspective: EvidencePerspective) => void
  analysisRange: DateRange | null
  contextDays: ContextDays
  periodRange: DateRange
  activityGroups: readonly ContextActivityGroup[]
  reactions: ReactionContext
  melonObservations: MelonObservationWithMetrics[] | null
}) {
  const evidence = getPerspectiveEvidence(perspective, activityGroups, reactions)
  const option = options.find(({ id }) => id === perspective)
  const review = getManualReview(analysisRange && { songId, range: analysisRange, contextDays, perspective }, {
    activityGroups, reactions, observations: melonObservations ?? [],
  })

  return (
    <section id="perspectives" aria-labelledby="perspective-title" className="workspace-card scroll-mt-32 lg:scroll-mt-20">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id="perspective-title" className="workspace-heading">관점별 근거</h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {analysisRange ? '선택 구간' : '조회 기간'} {formatDateRange(analysisRange ?? periodRange)}
        </p>
      </div>
      <fieldset className="mt-4 flex flex-wrap gap-2" aria-describedby="perspective-question">
        <legend className="sr-only">분석 관점</legend>
        {options.map(({ id, label }) => (
          <label key={id} className="cursor-pointer">
            <input type="radio" name="evidence-perspective" value={id} checked={perspective === id} onChange={() => onChange(id)} className="peer sr-only" />
            <span className={cn(
              'flex min-h-10 items-center rounded-lg border px-3.5 text-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring max-[959px]:min-h-11',
              perspective === id ? 'border-primary/25 bg-accent font-bold text-accent-foreground' : 'border-transparent bg-muted font-medium text-muted-foreground hover:border-input hover:text-foreground',
            )}>{label}</span>
          </label>
        ))}
      </fieldset>
      <p id="perspective-question" className="mt-3 text-sm text-muted-foreground" aria-live="polite">{option?.question}</p>

      {evidence.length === 0 ? (
        <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">이 기간에 이 관점과 연결된 근거가 없어요.</p>
      ) : (
        <div key={perspective} className="mt-5 space-y-5">
          {evidence.map(({ key, range, activities, originals }) => (
            <section key={key} aria-labelledby={`perspective-group-${key}`}>
              <div className="mb-2 flex flex-wrap items-baseline gap-x-2 border-b border-border pb-2">
                <h3 id={`perspective-group-${key}`} className="font-semibold">{contextLabels[key]}</h3>
                <span className="text-sm text-muted-foreground tabular-nums">{formatDateRange(range)}</span>
              </div>
              <ul className="space-y-2">
                {activities.map((activity) => (
                  <li key={`activity-${activity.id}`}>
                    <details className="rounded-lg border border-border bg-muted/40">
                      <summary className="cursor-pointer rounded-lg px-3.5 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                        <span className="text-sm text-muted-foreground">활동 기록 · {statusLabels[activity.status]} · <time dateTime={activity.date}>{formatDate(activity.date)}</time></span>
                        <span className="mt-1 block font-semibold">{activity.title}</span>
                        <span className="mt-1 block text-base leading-relaxed">{activity.summary}</span>
                      </summary>
                      <ActivityDetail activity={activity} melonObservations={melonObservations} />
                    </details>
                  </li>
                ))}
                {originals.map((post) => {
                  const listening = perspective === 'listening-motivation' ? post.listeningEvidence : undefined
                  const timing = reactionTimingLabels[post.timing]
                  return (
                    <li key={`original-${post.id}`} className="rounded-lg border border-border px-3.5 py-3">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-muted-foreground">
                        <span>공개 원글 · {post.platform}</span>
                        <time dateTime={post.publishedAt} className="tabular-nums">{formatDate(post.publishedAt)}</time>
                        {timing && <span className="rounded bg-accent px-1.5 font-medium text-primary">{timing}</span>}
                      </div>
                      {listening ? (
                        <dl className="mt-1.5 space-y-1">
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <dt className="text-sm font-medium text-muted-foreground">{listening.kind === 'prior-listening' ? '이전 청취 진술' : '청취 행동'}</dt>
                            <dd>{listening.behavior}</dd>
                          </div>
                          {listening.kind === 'stated-motive' && (
                            <div className="flex flex-wrap items-baseline gap-x-2">
                              <dt className="text-sm font-medium text-muted-foreground">직접 밝힌 계기</dt>
                              <dd>{listening.reason}</dd>
                            </div>
                          )}
                        </dl>
                      ) : <p className="mt-1.5 text-base leading-relaxed">{post.summary}</p>}
                      <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 rounded-md text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                        원문 보기 <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        <span className="sr-only">(새 탭에서 열림)</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      <ReviewPanel
        key={`${perspective}-${analysisRange?.start}-${analysisRange?.end}-${contextDays}`}
        review={review}
        range={analysisRange}
        contextDays={contextDays}
        perspectiveLabel={option?.label ?? ''}
      />
    </section>
  )
}
