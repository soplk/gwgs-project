import { Clapperboard, Disc3, Mic, Tv, Users } from 'lucide-react'
import { statusLabels } from '@/data/activities'
import type { ActivityCategory, ActivityStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const icons = {
  release: Disc3,
  content: Clapperboard,
  broadcast: Tv,
  fan: Users,
  concert: Mic,
} satisfies Record<ActivityCategory, unknown>

export function CategoryIcon({ category, className }: { category: ActivityCategory; className?: string }) {
  const Icon = icons[category]
  return <Icon className={className} aria-hidden="true" />
}

const statusStyles: Record<ActivityStatus, string> = {
  done: 'bg-secondary text-muted-foreground',
  announced: 'bg-sky-50 text-sky-900',
  scheduled: 'bg-sky-50 text-sky-900',
  cancelled: 'bg-red-50 text-red-800',
  unverified: 'bg-muted text-subtle',
}

export function StatusBadge({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={cn(
        'inline-flex min-h-5 items-center rounded-full px-2 py-0.5 text-xs font-medium',
        statusStyles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  )
}
