import type { Activity, ArtistPerformance, ISODate, PeriodId } from '@/lib/types'
import { AlbumPerformance } from '@/components/album-performance'
import { ConcertPerformance } from '@/components/concert-performance'
import { MelonChart } from '@/components/melon-chart'
import { YoutubePerformance } from '@/components/youtube-performance'

interface PerformancePanelProps {
  performance: ArtistPerformance
  period: PeriodId
  periodLabel: string
  range: { start: ISODate; end: ISODate }
  markers: Activity[]
  selectedActivityId: string | null
  onMarkerSelect: (id: string) => void
}

export function PerformancePanel({
  performance,
  period,
  periodLabel,
  range,
  markers,
  selectedActivityId,
  onMarkerSelect,
}: PerformancePanelProps) {
  return (
    <section id="performance" aria-label="성과" className="flex min-w-0 scroll-mt-36 flex-col gap-6 md:scroll-mt-24">
      <MelonChart
        melon={performance.melon}
        periodLabel={periodLabel}
        range={range}
        markers={markers}
        selectedActivityId={selectedActivityId}
        onMarkerSelect={onMarkerSelect}
      />
      <YoutubePerformance youtube={performance.youtube} period={period} />
      <AlbumPerformance albums={performance.albums} period={period} />
      <ConcertPerformance concerts={performance.concerts} period={period} />
    </section>
  )
}

export function PanelSection({
  title,
  description,
  aside,
  children,
}: {
  title: string
  description?: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-5 sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
        </div>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}
