import type { Activity, DateRange, ISODate, MelonChartData } from '@/lib/types'
import type { CategoryFilter } from '@/lib/diary'
import { MelonChart } from '@/components/melon-chart'

interface PerformancePanelProps {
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
    <section aria-label="음원 성과" className="min-w-0">
      <MelonChart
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
