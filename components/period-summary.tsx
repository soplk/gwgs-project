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
      className="rounded-xl border border-primary/15 bg-accent px-5 py-4 lg:px-6"
    >
      <h2 id="period-summary-title" className="text-base font-semibold text-foreground">기본 요약</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {artistName} 〈{songTitle}〉 · {periodLabel}
      </p>
      <p className="mt-2 text-base leading-relaxed text-pretty text-foreground">
        {summary ?? '이 기간에 정리된 활동 기록이 없어 요약을 제공하지 않아요.'}
      </p>
    </section>
  )
}
