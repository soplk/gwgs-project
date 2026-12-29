import { formatDate, formatNumber, isInPeriod } from '@/lib/diary'
import type { AlbumRecord, PeriodId } from '@/lib/types'
import { EmptyState } from '@/components/empty-state'
import { PanelSection } from '@/components/performance-panel'

interface AlbumPerformanceProps {
  albums: AlbumRecord[] | null
  period: PeriodId
}

export function AlbumPerformance({ albums, period }: AlbumPerformanceProps) {
  const list = albums?.filter((a) => isInPeriod(a.releaseDate, period)) ?? []

  return (
    <PanelSection title="음반 초동" description="초동: 발매일 포함 첫 7일 판매량">
      {!albums ? (
        <EmptyState compact message="미확인" description="음반 판매 자료를 아직 수집하지 않았어요." />
      ) : list.length === 0 ? (
        <EmptyState compact message="이 기간에 발매한 음반이 없어요." />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {list.map((album) => (
            <li key={album.title} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium text-foreground">{album.title}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground tabular-nums">
                  발매 {formatDate(album.releaseDate)} · 집계 기준 {formatDate(album.baseDate)}
                </p>
              </div>
              <p className="shrink-0 text-right text-lg font-semibold text-foreground tabular-nums">
                {album.firstWeekSales === null ? (
                  <span className="text-sm font-normal text-subtle">미확인</span>
                ) : (
                  formatNumber(album.firstWeekSales, '장')
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </PanelSection>
  )
}
