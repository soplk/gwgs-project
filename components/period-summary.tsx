interface PeriodSummaryProps {
  summary: string | null
  periodLabel: string
}

export function PeriodSummary({ summary, periodLabel }: PeriodSummaryProps) {
  return (
    <section
      aria-labelledby="period-summary-title"
      className="rounded-xl border border-primary/15 bg-accent px-5 py-4 lg:px-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="period-summary-title" className="text-[15px] font-semibold text-foreground">
          이번 기간 요약
          <span className="ml-2 font-normal text-muted-foreground">{periodLabel}</span>
        </h2>
        <span className="rounded-md bg-card px-2 py-0.5 text-xs font-medium text-accent-foreground">기본 요약</span>
      </div>
      <p className="mt-2 text-base leading-relaxed text-pretty text-foreground">
        {summary ?? '이 기간에 정리된 활동 기록이 없어 요약을 제공하지 않아요.'}
      </p>
    </section>
  )
}
