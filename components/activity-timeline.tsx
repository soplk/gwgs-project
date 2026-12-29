import {
  type CategoryFilter,
  type ContextActivityGroup,
  contextLabels,
  formatDateRange,
  groupByMonth,
} from '@/lib/diary'
import type { Activity, MelonObservation } from '@/lib/types'
import { ActivityFilter } from '@/components/activity-filter'
import { ActivityItem } from '@/components/activity-item'
import { EmptyState } from '@/components/empty-state'

interface ActivityTimelineProps {
  groups: (ContextActivityGroup & { total: number })[]
  contextActivities: Activity[]
  category: CategoryFilter
  onCategoryChange: (category: CategoryFilter) => void
  expandedId: string | null
  onToggle: (id: string) => void
  melonObservations: MelonObservation[] | null
}

export function ActivityTimeline({
  groups,
  contextActivities,
  category,
  onCategoryChange,
  expandedId,
  onToggle,
  melonObservations,
}: ActivityTimelineProps) {
  const activities = groups.flatMap(({ items }) => items)
  const hasAnalysis = groups.some(({ key }) => key === 'during')
  const sections = hasAnalysis
    ? groups.map(({ key, range, total, items }) => ({
        key,
        label: contextLabels[key],
        dateLabel: formatDateRange(range),
        total,
        items,
      }))
    : groupByMonth(activities).map((group) => ({ ...group, total: group.items.length, dateLabel: null }))

  return (
    <section
      aria-labelledby="timeline-title"
      className="min-w-0 rounded-xl border border-border bg-card px-4 py-5 sm:px-6 sm:py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="timeline-title" className="text-lg font-semibold text-foreground lg:text-xl">
          활동 연혁
          <span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">{activities.length}건</span>
        </h2>
      </div>

      <ActivityFilter value={category} onChange={onCategoryChange} activities={contextActivities} />

      {sections.length === 0 ? (
        <EmptyState
          className="mt-6"
          message="이 조건에 맞는 기록이 없어요."
          description={category === 'all' ? '선택한 기간에 수록된 활동이 없습니다.' : '다른 활동 유형을 선택해보세요.'}
          action={category === 'all' ? undefined : { label: '필터 초기화', onClick: () => onCategoryChange('all') }}
        />
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {sections.map((group) => (
            <section key={group.key} aria-labelledby={`activity-group-${group.key}`}>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-b border-border pb-2.5">
                <h3 id={`activity-group-${group.key}`} className="text-base font-semibold text-foreground">{group.label}</h3>
                {group.dateLabel && <span className="text-sm text-muted-foreground tabular-nums">{group.dateLabel}</span>}
                <span className="text-sm text-muted-foreground tabular-nums">{group.items.length}건</span>
              </div>
              {group.items.length > 0 ? (
                <ol className="mt-2 flex flex-col">
                  {group.items.map((activity, index) => (
                    <ActivityItem
                      key={activity.id}
                      activity={activity}
                      expanded={expandedId === activity.id}
                      onToggle={() => onToggle(activity.id)}
                      isLast={index === group.items.length - 1}
                      showFullDate={hasAnalysis}
                      melonObservations={melonObservations}
                    />
                  ))}
                </ol>
              ) : (
                <p className="py-3 text-sm text-muted-foreground">
                  {group.total > 0 ? '이 필터에 맞는 활동이 없어요.' : '자료 미확인'}
                </p>
              )}
            </section>
          ))}
        </div>
      )}
    </section>
  )
}
