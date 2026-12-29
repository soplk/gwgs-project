import { ArrowUpRight } from 'lucide-react'
import { ActivityDetail } from '@/components/activity-detail'
import { formatDate, formatDateRange, formatNumber, type ContextDays } from '@/lib/diary'
import { reactionTimingLabels } from '@/lib/reactions'
import type { getManualReview } from '@/lib/reviews'
import type { DateRange } from '@/lib/types'

type ResolvedReview = NonNullable<ReturnType<typeof getManualReview>>
type ReviewSource = ResolvedReview['sections'][number]['sentences'][number]['evidence'][number]

function SourceLink({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      원문 보기 <ArrowUpRight className="size-3.5" aria-hidden="true" />
      <span className="sr-only">(새 탭에서 열림)</span>
    </a>
  )
}

function ReviewEvidence({ source }: { source: ReviewSource }) {
  if (source.kind === 'activity') {
    return (
      <details className="rounded-md border border-border bg-card">
        <summary className="cursor-pointer rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          활동 · {source.item.title} · {formatDate(source.item.date)}
        </summary>
        <ActivityDetail activity={source.item} melonObservations={null} />
      </details>
    )
  }

  if (source.kind === 'observation') {
    const { date, dailyUsers, source: outlet, sourceUrl } = source.item
    return (
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md border border-border bg-card px-3 py-2 text-sm">
        <span>관측 · {formatDate(date)} · 일간 이용자 {formatNumber(dailyUsers, '명')}</span>
        <span className="text-muted-foreground">{outlet}</span>
        {sourceUrl && <SourceLink url={sourceUrl} />}
      </div>
    )
  }

  const { platform, publishedAt, sourceUrl, timing } = source.item
  const timingLabel = reactionTimingLabels[timing] ?? (timing === 'unknown' ? '비교 시점 미확인' : null)
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md border border-border bg-card px-3 py-2 text-sm">
      <span>공개 원글 · {platform} · {formatDate(publishedAt)}</span>
      {timingLabel && <span className="rounded bg-accent px-1.5 font-medium text-primary">{timingLabel}</span>}
      <SourceLink url={sourceUrl} />
    </div>
  )
}

export function ReviewPanel({ review, range, contextDays, perspectiveLabel }: {
  review: ResolvedReview | null
  range: DateRange | null
  contextDays: ContextDays
  perspectiveLabel: string
}) {
  return (
    <section aria-labelledby="review-title" className="mt-6 border-t border-border pt-5">
      <h3 id="review-title" className="text-base font-semibold">수동 검토문</h3>
      {range && (
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          검토문 조회 기준 · {formatDateRange(range)} · 앞뒤 {contextDays}일 · {perspectiveLabel}
        </p>
      )}
      {!review ? (
        <p className="mt-3 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground" role="status">
          검토문 없음{range === null && ' · 분석 구간을 선택하면 등록된 검토문을 확인할 수 있어요.'}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {review.needsReview && <p className="rounded-md border border-primary/20 bg-accent px-3 py-2 text-sm font-semibold text-primary" role="status">근거 재확인 필요</p>}
          <div className="grid gap-3 lg:grid-cols-2">
            {review.sections.map(({ id, label, sentences }) => (
              <section key={id} aria-labelledby={`review-${id}`} className="min-w-0 rounded-lg border border-border bg-muted/40 p-3.5 sm:p-4">
                <h4 id={`review-${id}`} className="font-semibold">{label}</h4>
                {sentences.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">기록 없음</p> : (
                  <ul className="mt-2 space-y-3">
                    {sentences.map(({ text, evidence, needsReview, hasUnclearTiming }, index) => (
                      <li key={index} className="space-y-1.5">
                        {text && <p className="text-base leading-relaxed">{text}</p>}
                        {needsReview && <p className="text-sm text-muted-foreground">연결된 근거를 확인할 수 없어 이 문장을 보류했어요.</p>}
                        {hasUnclearTiming && <p className="text-sm text-muted-foreground">원글 게시 시점을 다시 확인할 때까지 이 설명을 보류했어요.</p>}
                        {evidence.length > 0 && (
                          <ul aria-label="문장 근거" className="space-y-1.5">
                            {evidence.map((source, sourceIndex) => <li key={sourceIndex}><ReviewEvidence source={source} /></li>)}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
