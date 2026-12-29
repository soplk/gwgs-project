import { formatDate, formatNumber, isInPeriod } from '@/lib/diary'
import type { ConcertData, ConcertStatus, PeriodId } from '@/lib/types'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/empty-state'
import { PanelSection } from '@/components/performance-panel'

interface ConcertPerformanceProps {
  concerts: ConcertData | null
  period: PeriodId
}

const statusText: Record<ConcertStatus, string> = { held: '개최', scheduled: '예정', cancelled: '취소' }

export function ConcertPerformance({ concerts, period }: ConcertPerformanceProps) {
  const events = concerts?.events.filter((e) => isInPeriod(e.date, period)) ?? []
  const held = events.filter((e) => e.status === 'held')
  const cities = Array.from(new Set(held.map((e) => e.city)))

  return (
    <PanelSection
      title="공연"
      description={concerts ? `기준일 ${formatDate(concerts.baseDate)} · 예정·취소 공연은 횟수에서 제외` : '기준일 미확인'}
    >
      {!concerts ? (
        <EmptyState compact message="실제 개최 횟수 미확인" description="공연 자료를 아직 수집하지 않았어요." />
      ) : events.length === 0 ? (
        <EmptyState compact message="이 기간에 확인된 공연이 없어요." />
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className="text-sm text-muted-foreground">실제 개최</span>
            <span className="text-2xl font-bold text-foreground tabular-nums">{held.length}회</span>
            {cities.length > 0 && <span className="text-sm text-muted-foreground">{cities.join(' · ')}</span>}
          </div>
          <ul className="mt-3 flex flex-col divide-y divide-border">
            {events.map((event) => (
              <li key={`${event.date}-${event.venue}`} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className={cn('text-[15px] font-medium', event.status === 'held' ? 'text-foreground' : 'text-muted-foreground')}>
                    {event.city} · {event.venue}
                  </p>
                  <p className="text-[13px] text-subtle tabular-nums">{formatDate(event.date)}</p>
                </div>
                {event.status === 'held' ? (
                  <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                    {event.attendance === null ? (
                      <span className="font-normal text-subtle">관객 수 미확인</span>
                    ) : (
                      formatNumber(event.attendance, '명')
                    )}
                  </span>
                ) : (
                  <span
                    className={cn(
                      'shrink-0 rounded border px-1.5 py-0.5 text-xs font-medium',
                      event.status === 'scheduled'
                        ? 'border-primary/20 bg-accent text-accent-foreground'
                        : 'border-border bg-muted text-subtle',
                    )}
                  >
                    {statusText[event.status]}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </PanelSection>
  )
}
