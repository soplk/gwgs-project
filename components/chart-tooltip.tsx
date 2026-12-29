import { formatDate, formatNumber, weekday } from '@/lib/diary'
import type { MelonObservation } from '@/lib/types'

interface ChartTooltipProps {
  observation: MelonObservation
  x: number
  y: number
  containerWidth: number
}

const TOOLTIP_WIDTH = 188

export function ChartTooltip({ observation, x, y, containerWidth }: ChartTooltipProps) {
  const left = Math.min(Math.max(x - TOOLTIP_WIDTH / 2, 0), containerWidth - TOOLTIP_WIDTH)
  const placeBelow = y < 96

  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-20 rounded-lg border border-border bg-popover px-3 py-2.5 shadow-[0_8px_24px_-12px_rgba(25,35,59,0.22)] animate-in fade-in-0 duration-150"
      style={{
        width: TOOLTIP_WIDTH,
        left,
        top: placeBelow ? y + 14 : undefined,
        bottom: placeBelow ? undefined : `calc(100% - ${y - 14}px)`,
      }}
    >
      <p className="text-xs text-subtle tabular-nums">
        {formatDate(observation.date)} ({weekday(observation.date)})
      </p>
      <dl className="mt-1.5 flex flex-col gap-1 text-[13px]">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">일간 순위</dt>
          <dd className="font-semibold text-primary tabular-nums">{observation.rank}위</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">일간 이용자</dt>
          <dd className="font-medium text-foreground tabular-nums">{formatNumber(observation.dailyUsers, '명')}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">출처</dt>
          <dd className="text-foreground">{observation.source}</dd>
        </div>
      </dl>
    </div>
  )
}
