import { RotateCcw } from 'lucide-react'
import { categoryLabels, categoryOrder } from '@/data/activities'
import type { CategoryFilter } from '@/lib/diary'
import type { Activity } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ActivityFilterProps {
  value: CategoryFilter
  onChange: (value: CategoryFilter) => void
  activities: Activity[]
}

export function ActivityFilter({ value, onChange, activities }: ActivityFilterProps) {
  const options: { id: CategoryFilter; label: string; count: number }[] = [
    { id: 'all', label: '전체', count: activities.length },
    ...categoryOrder.map((id) => ({
      id,
      label: categoryLabels[id],
      count: activities.filter((a) => a.category === id).length,
    })),
  ]

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="활동 유형 필터">
      {options.map((option) => {
        const active = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-[959px]:h-11',
              active
                ? 'border-primary bg-primary font-semibold text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-subtle/40 hover:text-foreground',
            )}
          >
            {option.label}
            <span
              className={cn(
                'text-xs tabular-nums',
                active ? 'text-primary-foreground/80' : option.count === 0 ? 'text-subtle/60' : 'text-subtle',
              )}
            >
              {option.count}
            </span>
          </button>
        )
      })}
      {value !== 'all' && (
        <button
          type="button"
          onClick={() => onChange('all')}
          className="ml-1 flex h-9 items-center gap-1 rounded-md px-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring max-[959px]:h-11"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          필터 초기화
        </button>
      )}
    </div>
  )
}
