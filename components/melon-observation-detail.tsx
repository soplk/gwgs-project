import { ArrowUpRight, X } from 'lucide-react'
import type { Ref } from 'react'
import { formatDate, formatNumber, weekday } from '@/lib/diary'
import { formatMelonChange, formatMelonChangeRate } from '@/lib/melon'
import type { MelonObservation, MelonObservationWithMetrics } from '@/lib/types'

export function melonRankLabel(observation: MelonObservation) {
  if (observation.status === 'outside-chart') return '차트 밖'
  return formatNumber(observation.rank, '위')
}

function Metric({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
      {note && <dd className="mt-0.5 text-sm text-muted-foreground">{note}</dd>}
    </div>
  )
}

export function MelonObservationDetail({
  id,
  observation,
  headingRef,
  onClose,
}: {
  id: string
  observation: MelonObservationWithMetrics
  headingRef: Ref<HTMLHeadingElement>
  onClose: () => void
}) {
  const { date, rank, dailyUsers, dailyChange, dailyChangeRate, sevenDayAverage, source, sourceUrl, checkedAt } = observation
  const missingChangeReason = dailyUsers === null ? '당일 이용자 수 미확인' : '전일 이용자 수 미확인'
  const changeDirection = dailyChange === null ? missingChangeReason
    : dailyChange > 0 ? '증가' : dailyChange < 0 ? '감소' : '변화 없음'

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-5 scroll-mt-28 rounded-xl border border-primary/20 bg-accent/60 p-4"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3
          ref={headingRef}
          id={`${id}-title`}
          tabIndex={-1}
          className="scroll-mt-28 rounded-sm text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <time dateTime={date}>{formatDate(date)} ({weekday(date)})</time> 관측 상세
        </h3>
        <button
          type="button"
          aria-label="관측 상세 닫기"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-card focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-5">
        <Metric label="일간 이용자 수" value={formatNumber(dailyUsers, '명')} />
        <Metric
          label="일간 순위"
          value={melonRankLabel(observation)}
          note={rank === null && observation.status === 'outside-chart' ? '차트 수록 범위 밖' : undefined}
        />
        <Metric
          label="전일 증감"
          value={dailyChange === null ? '미산출' : formatMelonChange(dailyChange)}
          note={changeDirection}
        />
        <Metric
          label="전일 증감률"
          value={dailyChangeRate === null ? (dailyChange === null ? '미산출' : '산출 불가') : formatMelonChangeRate(dailyChangeRate)}
          note={dailyChangeRate === null && dailyChange !== null ? '전일 이용자 수 0명' : undefined}
        />
        <Metric
          label="7일 이동평균"
          value={sevenDayAverage === null ? '미산출' : formatNumber(Math.round(sevenDayAverage), '명')}
          note={sevenDayAverage === null ? '7일 연속 이용자 수 미확인' : undefined}
        />
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="text-muted-foreground">출처 {source}</span>
        <span className="text-muted-foreground">확인일 {formatDate(checkedAt)}</span>
        {sourceUrl ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1 rounded-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            원문 보기
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only">(새 탭)</span>
          </a>
        ) : (
          <span className="text-muted-foreground">원문 주소 미확인</span>
        )}
      </div>
    </section>
  )
}
