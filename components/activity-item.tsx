import { ChevronDown } from 'lucide-react'
import { categoryLabels } from '@/data/activities'
import { formatDate, formatMonthDay, weekday } from '@/lib/diary'
import type { Activity, MelonObservation } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ActivityDetail } from '@/components/activity-detail'
import { CategoryIcon, StatusBadge } from '@/components/activity-meta'

interface ActivityItemProps {
  activity: Activity
  expanded: boolean
  onToggle: () => void
  isLast: boolean
  showFullDate: boolean
  melonObservations: MelonObservation[] | null
}

export function ActivityItem({ activity, expanded, onToggle, isLast, showFullDate, melonObservations }: ActivityItemProps) {
  const panelId = `activity-panel-${activity.id}`
  const isCancelled = activity.status === 'cancelled'

  return (
    <li
      id={`activity-${activity.id}`}
      className={cn(
        'grid scroll-mt-36 md:scroll-mt-24',
        showFullDate ? 'grid-cols-[88px_20px_minmax(0,1fr)] sm:grid-cols-[96px_24px_minmax(0,1fr)]'
          : 'grid-cols-[44px_20px_minmax(0,1fr)] sm:grid-cols-[56px_24px_minmax(0,1fr)]',
      )}
    >
      <div className="pt-4 text-right">
        <time
          dateTime={activity.date}
          className={cn(
            'block text-[15px] font-bold tabular-nums transition-colors duration-200',
            expanded ? 'text-primary' : 'text-foreground',
          )}
        >
          {showFullDate ? formatDate(activity.date) : formatMonthDay(activity.date)}
        </time>
        <span className="text-xs text-subtle">{weekday(activity.date)}</span>
      </div>

      <div className="relative flex justify-center" aria-hidden="true">
        <span className={cn('absolute top-0 w-px bg-border', isLast ? 'h-6' : 'bottom-0')} />
        <span
          className={cn(
            'relative mt-[22px] size-2.5 rounded-full border-2 transition-colors duration-200',
            expanded ? 'border-primary bg-primary' : 'border-input bg-card',
          )}
        />
      </div>

      <div
        className={cn(
          'mb-1 rounded-lg border border-transparent transition-colors duration-200',
          expanded ? 'border-primary/15 bg-accent/75' : 'hover:bg-muted/70',
        )}
      >
        <button
          id={`activity-toggle-${activity.id}`}
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-start gap-3 rounded-lg px-3 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring sm:px-4"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-[13px] font-medium text-muted-foreground">
                <CategoryIcon category={activity.category} className="size-3.5" />
                {categoryLabels[activity.category]}
              </span>
              <StatusBadge status={activity.status} />
            </span>
            <span
              className={cn(
                'text-base leading-snug font-bold text-pretty sm:text-[17px]',
                isCancelled ? 'text-muted-foreground line-through decoration-subtle/60' : 'text-foreground',
              )}
            >
              {activity.title}
            </span>
            <span className="text-[15px] leading-relaxed text-muted-foreground text-pretty">{activity.summary}</span>
          </span>
          <span
            className={cn(
              'mt-0.5 flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[13px] font-medium transition-colors duration-200',
              expanded ? 'text-primary' : 'text-subtle',
            )}
          >
            <span className="hidden sm:inline">{expanded ? '접기' : '상세 보기'}</span>
            <ChevronDown
              className={cn('size-4 transition-transform duration-200', expanded && 'rotate-180')}
              aria-hidden="true"
            />
          </span>
        </button>

        <div
          id={panelId}
          role="region"
          aria-label={`${activity.title} 상세`}
          className={cn(
            'grid transition-[grid-template-rows] duration-250 ease-out',
            expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          )}
        >
          <div className="overflow-hidden" inert={!expanded}>
            <ActivityDetail activity={activity} melonObservations={melonObservations} />
          </div>
        </div>
      </div>
    </li>
  )
}
