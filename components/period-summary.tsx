interface PeriodSummaryProps {
  artistName: string
  songTitle: string
  summary: string | null
  periodLabel: string
}

export function PeriodSummary({ artistName, songTitle, summary, periodLabel }: PeriodSummaryProps) {
  return (
    <section
      aria-labelledby="period-summary-title"
      className="flex min-w-0 flex-col justify-center rounded-xl border border-primary/10 bg-accent px-5 py-6 sm:px-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="period-summary-title" className="text-sm font-bold text-primary">기본 요약</h2>
        <p className="text-sm font-medium text-muted-foreground">{artistName} · {periodLabel}</p>
      </div>
      <p className="mt-2 text-[28px] leading-tight font-extrabold tracking-tight text-accent-foreground sm:text-[32px]">
        {songTitle}
      </p>
      <p className="mt-2.5 text-base leading-[1.65] text-pretty text-foreground">
        {summary ?? '이 기간에 정리된 활동 기록이 없어 요약을 제공하지 않아요.'}
      </p>
    </section>
  )
}
