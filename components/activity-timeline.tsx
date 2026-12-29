import { ArrowDownRight } from 'lucide-react'
import { type CategoryFilter, groupByMonth } from '@/lib/diary'
import type { Activity, MelonObservation } from '@/lib/types'
import { ActivityFilter } from '@/components/activity-filter'
import { ActivityItem } from '@/components/activity-item'
import { EmptyState } from '@/components/empty-state'

interface ActivityTimelineProps {
  activities: Activity[]
  allPeriodActivities: Activity[]
  category: CategoryFilter
  onCategoryChange: (category: CategoryFilter) => void
  expandedId: string | null
  onToggle: (id: string) => void
  melonObservations: MelonObservation[] | null
}

export function ActivityTimeline({
  activities,
  allPeriodActivities,
  category,
  onCategoryChange,
  expandedId,
  onToggle,
  melonObservations,
}: ActivityTimelineProps) {
  const groups = groupByMonth(activities)

  return (
    <section
      aria-labelledby="timeline-title"
      className="min-w-0 rounded-xl border border-border bg-card px-4 py-5 sm:px-6 sm:py-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="timeline-title" className="text-lg font-semibold text-foreground lg:text-xl">
          활동 연혁
          <span className="ml-2 text-sm font-normal text-subtle tabular-nums">{activities.length}건</span>
        </h2>
        <a
          href="#performance"
          className="flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-medium text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring min-[960px]:hidden"
        >
          성과 보기
          <ArrowDownRight className="size-4" aria-hidden="true" />
        </a>
      </div>

      <ActivityFilter value={category} onChange={onCategoryChange} activities={allPeriodActivities} />

      {groups.length === 0 ? (
        <EmptyState
          className="mt-6"
          message="이 조건에 맞는 기록이 없어요."
          description={category === 'all' ? '선택한 기간에 수록된 활동이 없습니다.' : '다른 활동 유형을 선택해보세요.'}
          action={category === 'all' ? undefined : { label: '필터 초기화', onClick: () => onCategoryChange('all') }}
        />
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {groups.map((group) => (
            <div key={group.key}>
              <div className="flex items-baseline gap-2 border-b border-border pb-2.5">
                <h3 className="text-[15px] font-semibold text-foreground">{group.label}</h3>
                <span className="text-[13px] text-subtle tabular-nums">{group.items.length}건</span>
              </div>
              <ol className="mt-2 flex flex-col">
                {group.items.map((activity, index) => (
                  <ActivityItem
                    key={activity.id}
                    activity={activity}
                    expanded={expandedId === activity.id}
                    onToggle={() => onToggle(activity.id)}
                    isLast={index === group.items.length - 1}
                    melonObservations={melonObservations}
                  />
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
