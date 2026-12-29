import { RotateCcw } from 'lucide-react'
import { contextDayOptions, type ContextDays } from '@/lib/diary'
import { cn } from '@/lib/utils'

export function EvidenceControls({ contextDays, onContextChange, canReset, onReset }: {
  contextDays: ContextDays
  onContextChange: ((days: ContextDays) => void) | null
  canReset: boolean
  onReset: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {onContextChange && (
        <fieldset className="flex flex-wrap items-center gap-1.5">
          <legend className="sr-only">전후 범위</legend>
          <span aria-hidden="true" className="mr-1.5 text-sm text-muted-foreground">전후 범위</span>
          {contextDayOptions.map((days) => (
            <label key={days} className="cursor-pointer">
              <input
                type="radio"
                name="activity-context-days"
                checked={contextDays === days}
                onChange={() => onContextChange(days)}
                className="peer sr-only"
              />
              <span className={cn(
                'flex h-9 min-w-11 items-center justify-center rounded-md border bg-card px-2.5 text-sm tabular-nums peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
                contextDays === days ? 'border-primary bg-accent font-semibold text-primary' : 'border-border text-muted-foreground hover:bg-muted',
              )}>
                {days}일
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <button
        type="button"
        onClick={onReset}
        aria-disabled={!canReset}
        className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:text-muted-foreground aria-disabled:hover:bg-card"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        전체 필터 초기화
      </button>
    </div>
  )
}
