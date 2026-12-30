import { useEffect, useId, useState, type FormEvent } from 'react'
import { formatDate, formatNumber } from '@/lib/diary'
import { formatMelonChange, formatMelonChangeRate, getAnalysisRangeError, summarizeMelonRange } from '@/lib/melon'
import type { DateRange, MelonObservationWithMetrics } from '@/lib/types'
import { cn } from '@/lib/utils'

const emptyDates: DateRange = { start: '', end: '' }

export function MelonAnalysisControls({
  limits,
  selection,
  onChange,
}: {
  limits: DateRange
  selection: DateRange | null
  onChange: (range: DateRange | null) => void
}) {
  const id = useId()
  const [draft, setDraft] = useState(selection ?? emptyDates)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setDraft(selection ?? emptyDates)
    setError(null)
  }, [selection])

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = getAnalysisRangeError(draft, limits)
    setError(message)
    if (!message) onChange(draft)
  }

  return (
    <form aria-label="분석 구간 입력" noValidate onSubmit={apply} className="mb-5 rounded-xl bg-muted px-3.5 py-3 sm:px-4">
      <div className="grid grid-cols-1 items-end gap-2.5 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap">
        {(['start', 'end'] as const).map((field) => (
          <label key={field} className="flex min-w-0 flex-col gap-1 text-sm font-medium text-muted-foreground">
            {field === 'start' ? '시작일' : '종료일'}
            <input
              type="date"
              required
              min={limits.start}
              max={limits.end}
              value={draft[field]}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : `${id}-hint`}
              onChange={(event) => {
                setDraft({ ...draft, [field]: event.target.value })
                setError(null)
              }}
              className="h-11 min-w-0 rounded-lg border border-input bg-card px-2.5 text-base font-medium text-foreground tabular-nums aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-ring sm:min-w-36"
            />
          </label>
        ))}
        <button type="submit" className="h-11 rounded-lg bg-primary px-3.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          구간 적용
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(emptyDates)
            setError(null)
            onChange(null)
          }}
          className="h-11 rounded-lg bg-card px-3.5 text-sm font-semibold text-foreground ring-1 ring-inset ring-input transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          구간 해제
        </button>
        <p id={`${id}-hint`} className="pb-0.5 text-sm leading-relaxed text-muted-foreground min-[360px]:col-span-2 xl:ml-auto">
          날짜를 입력하거나 차트에서 드래그해 구간을 선택하세요.
        </p>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </form>
  )
}

export function MelonAnalysisSummary({
  range,
  selected,
  observations,
}: {
  range: DateRange
  selected: boolean
  observations: readonly MelonObservationWithMetrics[]
}) {
  const titleId = useId()
  const summary = summarizeMelonRange(observations, range)
  const { startUsers, endUsers, previousUsers, change, changeRate, observedDays, totalDays, singleDay } = summary
  const changeNote = change === null ? (singleDay ? '당일 또는 전일 이용자 수 미확인' : '시작일 또는 종료일 이용자 수 미확인') : null

  const metrics: { label: string; value: string; emphasis?: boolean }[] = singleDay
    ? [
        { label: '전일 이용자 수', value: formatNumber(previousUsers, '명') },
        { label: '당일 이용자 수', value: formatNumber(endUsers, '명') },
        { label: '전일 증감', value: change === null ? '미산출' : formatMelonChange(change), emphasis: true },
        { label: '전일 증감률', value: changeRate !== null ? formatMelonChangeRate(changeRate) : change === null ? '미산출' : '산출 불가' },
      ]
    : [
        { label: '시작일 이용자 수', value: formatNumber(startUsers, '명') },
        { label: '종료일 이용자 수', value: formatNumber(endUsers, '명') },
        { label: '구간 변화량', value: change === null ? '미산출' : formatMelonChange(change), emphasis: true },
      ]

  return (
    <section aria-labelledby={titleId} aria-live="polite" className="mt-5 rounded-xl bg-muted p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 id={titleId} className="text-base font-bold">{selected ? '선택 구간 요약' : '조회 기간 전체 요약'}</h3>
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatDate(range.start)}{!singleDay && ` – ${formatDate(range.end)}`}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2">
        {metrics.map(({ label, value, emphasis }) => (
          <div key={label} className={cn('min-w-0 rounded-lg px-3 py-2.5', emphasis && change !== null ? 'bg-accent' : 'bg-card')}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className={cn('mt-1 text-lg font-bold tabular-nums', emphasis && change !== null && (change < 0 ? 'text-destructive' : 'text-primary'))}>{value}</dd>
          </div>
        ))}
        <div className="min-w-0 rounded-lg bg-card px-3 py-2.5">
          <dt className="text-sm text-muted-foreground">이용자 수 관측</dt>
          <dd className="mt-1 text-lg font-bold tabular-nums">{totalDays}일 중 {observedDays}일 관측</dd>
        </div>
      </dl>
      {changeNote && <p className="mt-2 text-sm text-muted-foreground">{changeNote}</p>}
      {singleDay && previousUsers === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">전일 이용자 수가 0명이므로 증감률을 산출할 수 없습니다.</p>
      )}
    </section>
  )
}
