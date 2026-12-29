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
  done: 'border-border bg-card text-muted-foreground',
  announced: 'border-primary/20 bg-accent text-accent-foreground',
  scheduled: 'border-primary/20 bg-accent text-accent-foreground',
  cancelled: 'border-border bg-muted text-subtle',
  unverified: 'border-dashed border-subtle/50 bg-card text-subtle',
}

export function StatusBadge({ status }: { status: ActivityStatus }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded border px-1.5 text-xs font-medium',
        statusStyles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  )
}
