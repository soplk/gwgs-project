import type { Activity, DateRange, ISODate, MelonChartData } from '@/lib/types'
import type { CategoryFilter } from '@/lib/diary'
import { MelonChart } from '@/components/melon-chart'

interface PerformancePanelProps {
  songId: string
  melon: MelonChartData | null
  songTitle: string
  periodLabel: string
  range: DateRange
  analysisRange: DateRange | null
  onAnalysisRangeChange: (range: DateRange | null) => void
  observationDate: ISODate | null
  onObservationChange: (date: ISODate | null) => void
  markers: Activity[]
  activityCategory: CategoryFilter
  visibleActivityIds: ReadonlySet<string>
  selectedActivityId: string | null
  onMarkerSelect: (id: string) => void
}

export function PerformancePanel({
  songId,
  melon,
  songTitle,
  periodLabel,
  range,
  analysisRange,
  onAnalysisRangeChange,
  observationDate,
  onObservationChange,
  markers,
  activityCategory,
  visibleActivityIds,
  selectedActivityId,
  onMarkerSelect,
}: PerformancePanelProps) {
  return (
    <section id="performance" aria-label="음원 성과" className="min-w-0 scroll-mt-32 lg:scroll-mt-20">
      <MelonChart
        key={songId}
        melon={melon}
        songTitle={songTitle}
        periodLabel={periodLabel}
        range={range}
        analysisRange={analysisRange}
        onAnalysisRangeChange={onAnalysisRangeChange}
        observationDate={observationDate}
        onObservationChange={onObservationChange}
        markers={markers}
        activityCategory={activityCategory}
        visibleActivityIds={visibleActivityIds}
        selectedActivityId={selectedActivityId}
        onMarkerSelect={onMarkerSelect}
      />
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
    <div className="workspace-card">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="workspace-heading">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {aside}
      </div>
      <div className="mt-5">{children}</div>
    </div>
  )
}
