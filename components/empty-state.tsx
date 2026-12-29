import { Inbox, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  message: string
  description?: string
  action?: { label: string; onClick: () => void }
  compact?: boolean
  className?: string
}

export function EmptyState({ message, description, action, compact, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border text-center',
        compact ? 'gap-1 px-4 py-6' : 'gap-2 px-6 py-12',
        className,
      )}
    >
      {!compact && (
        <span className="mb-1 flex size-10 items-center justify-center rounded-full bg-muted text-subtle">
          <Inbox className="size-5" aria-hidden="true" />
        </span>
      )}
      <p className={cn('font-medium text-foreground', compact ? 'text-sm' : 'text-[15px]')}>{message}</p>
      {description && <p className="text-[13px] text-subtle">{description}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-2 flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          {action.label}
        </button>
      )}
    </div>
  )
}
