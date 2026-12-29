import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { contextLabels, formatDate, formatDateRange } from '@/lib/diary'
import { defaultReactionFilter, reactionTimingLabels, type ReactionFilter, type filterReactionContext } from '@/lib/reactions'
import type { Activity } from '@/lib/types'
import { cn } from '@/lib/utils'

type VisibleReactions = ReturnType<typeof filterReactionContext>
type VisibleReaction = VisibleReactions['items'][number]

const sourceLabels = { all: '전체', community: '커뮤니티', sns: 'SNS' }
const sources = ['all', 'community', 'sns'] as const
const controlClass = 'rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

function ReactionItem({ item, expanded, onToggle, relatedActivities, visibleActivityIds, onOpenActivity }: {
  item: VisibleReaction
  expanded: boolean
  onToggle: () => void
  relatedActivities: readonly Activity[]
  visibleActivityIds: ReadonlySet<string>
  onOpenActivity: (id: string) => void
}) {
  const timingLabel = reactionTimingLabels[item.timing]
  const detailsId = `reaction-detail-${item.id}`

  return (
    <li className={cn('rounded-lg border border-border', expanded && 'border-primary/25 bg-accent/60')}>
      <button
        id={`reaction-toggle-${item.id}`}
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={onToggle}
        className={cn(controlClass, 'flex w-full scroll-mt-24 items-start justify-between gap-3 p-3.5 text-left hover:bg-muted')}
      >
        <span className="min-w-0 space-y-1.5">
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{item.platform}</span>
            <span>{sourceLabels[item.sourceType]}</span>
            <time dateTime={item.publishedAt} className="tabular-nums">{formatDate(item.publishedAt)}</time>
            {timingLabel && <span className="rounded bg-accent px-1.5 font-medium text-primary">{timingLabel}</span>}
          </span>
          <span className="block text-base leading-relaxed">{item.summary}</span>
          {item.topics.length > 0 && <span className="block text-sm text-muted-foreground">{item.topics.join(' · ')}</span>}
        </span>
        <ChevronDown aria-hidden="true" className={cn('mt-1 size-4 shrink-0 text-muted-foreground', expanded && 'rotate-180')} />
      </button>
      <div id={detailsId} hidden={!expanded} className="mx-3.5 space-y-3 border-t border-primary/15 py-3 text-sm">
        <p className="text-muted-foreground">확인일 <time dateTime={item.checkedAt}>{formatDate(item.checkedAt)}</time></p>
        <div className="flex flex-wrap items-center gap-3">
          <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className={cn(controlClass, 'inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4')}>
            원문 보기 <ArrowUpRight className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(새 탭에서 열림)</span>
          </a>
        </div>
        {relatedActivities.length > 0 && (
          <div className="space-y-1">
            <p className="font-medium text-muted-foreground">연결 활동</p>
            <ul className="space-y-1">
              {relatedActivities.map(({ id, date, title }) => (
                <li key={id}>
                  <time dateTime={date} className="mr-2 text-muted-foreground">{formatDate(date)}</time>
                  {visibleActivityIds.has(id) ? (
                    <button type="button" className={cn(controlClass, 'text-left font-medium text-primary underline underline-offset-4')} onClick={() => onOpenActivity(id)}>{title}</button>
                  ) : <span>{title}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </li>
  )
}

export function ReactionPanel({ reaction, topics, filter, onFilterChange, expandedId, expandedTopic, onPostChange, onTopicChange, activities, visibleActivityIds, onOpenActivity }: {
  reaction: VisibleReactions
  topics: readonly string[]
  filter: ReactionFilter
  onFilterChange: (filter: ReactionFilter) => void
  expandedId: string | null
  expandedTopic: string | null
  onPostChange: (id: string | null) => void
  onTopicChange: (topic: string | null) => void
  activities: readonly Activity[]
  visibleActivityIds: ReadonlySet<string>
  onOpenActivity: (id: string) => void
}) {
  const filtered = filter.source !== 'all' || filter.topic !== null
  const topicOptions = filter.topic !== null && !topics.includes(filter.topic) ? [...topics, filter.topic] : topics

  function openPost(id: string) {
    onPostChange(id)
    requestAnimationFrame(() => document.getElementById(`reaction-toggle-${id}`)?.focus())
  }

  return (
    <section aria-labelledby="reaction-title" className="min-w-0 rounded-xl border border-border bg-card px-4 py-5 sm:px-6 sm:py-6">
      <h2 id="reaction-title" className="text-lg font-semibold lg:text-xl">공개 반응</h2>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div role="group" aria-label="반응 출처 필터" className="flex flex-wrap gap-1.5">
          {sources.map((source) => (
            <button
              key={source}
              type="button"
              aria-pressed={source === filter.source}
              onClick={() => onFilterChange({ ...filter, source })}
              className={cn(controlClass, 'h-9 rounded-full border px-3 text-sm', source === filter.source
                ? 'border-primary bg-primary font-semibold text-primary-foreground'
                : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground')}
            >
              {sourceLabels[source]}
            </button>
          ))}
        </div>
        <label className="flex min-w-28 flex-col gap-1 text-sm text-muted-foreground">
          반응 주제
          <select
            value={filter.topic ?? ''}
            onChange={(event) => onFilterChange({ ...filter, topic: event.target.value || null })}
            className={cn(controlClass, 'h-9 border border-border bg-card px-2 text-foreground')}
          >
            <option value="">전체 주제</option>
            {topicOptions.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
          </select>
        </label>
      </div>

      {(reaction.totals.originalCount > 0 || reaction.groups.some(({ survey }) => survey.status === 'surveyed')) && (
        <p aria-live="polite" className="mt-5 text-sm font-medium tabular-nums">
          수록 원글 {reaction.totals.originalCount}건 · 플랫폼 {reaction.totals.platformCount}곳
        </p>
      )}
      {filtered && (
        <button type="button" onClick={() => onFilterChange(defaultReactionFilter)} className={cn(controlClass, 'mt-3 text-sm font-medium text-primary underline underline-offset-4')}>
          반응 필터 초기화
        </button>
      )}

      {reaction.totals.topics.length > 0 && (
        <div className="mt-3 rounded-lg bg-muted p-3">
          <h3 className="text-sm font-semibold">주제별 표본</h3>
          <ul className="mt-2 space-y-1">
            {reaction.totals.topics.map(({ topic, originalCount, platformCount }) => {
              const expanded = topic === expandedTopic
              const detailsId = `reaction-topic-${encodeURIComponent(topic)}`
              return (
                <li key={topic}>
                  <button type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={() => onTopicChange(expanded ? null : topic)} className={cn(controlClass, 'flex w-full flex-wrap items-center gap-x-2 p-1 text-left text-sm hover:bg-card')}>
                    <span className="font-semibold">{topic}</span>
                    <span className="text-muted-foreground tabular-nums">원글 {originalCount}건 · 플랫폼 {platformCount}곳</span>
                    <ChevronDown aria-hidden="true" className={cn('ml-auto size-4', expanded && 'rotate-180')} />
                  </button>
                  <div id={detailsId} hidden={!expanded}>
                    {expanded && (
                      <ul className="space-y-2 border-l border-border py-2 pl-3">
                        {reaction.items.filter((post) => post.topics.includes(topic)).map((post) => (
                          <li key={post.id}>
                            <button type="button" onClick={() => openPost(post.id)} className={cn(controlClass, 'text-left text-sm leading-relaxed text-primary underline underline-offset-4')}>
                              {post.platform} · {post.summary}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="mt-6 space-y-6">
        {reaction.groups.map(({ key, range, items, survey }) => (
          <section key={key} aria-labelledby={`reaction-group-${key}`}>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-b border-border pb-2.5">
              <h3 id={`reaction-group-${key}`} className="font-semibold">{contextLabels[key]}</h3>
              <span className="text-sm text-muted-foreground tabular-nums">{formatDateRange(range)}</span>
              {items.length > 0 && <span className="text-sm text-muted-foreground tabular-nums">{items.length}건</span>}
            </div>
            {items.length > 0 ? (
              <ol className="mt-3 space-y-2">
                {items.map((item) => (
                  <ReactionItem key={item.id} item={item} expanded={expandedId === item.id} onToggle={() => onPostChange(expandedId === item.id ? null : item.id)} relatedActivities={activities.filter(({ id }) => item.relatedActivityIds.includes(id))} visibleActivityIds={visibleActivityIds} onOpenActivity={onOpenActivity} />
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                {survey.status === 'not-surveyed' ? '자료 미확인'
                  : survey.status === 'partially-surveyed' ? '조사한 범위에 수록된 원글이 없어요.'
                  : filtered ? '이 필터에 맞는 수록 원글 0건' : '수록 원글 0건'}
              </p>
            )}
            {survey.records.length > 0 && (
              <details className="mt-3 text-sm text-muted-foreground">
                <summary className={cn(controlClass, 'w-fit cursor-pointer')}>{survey.status === 'partially-surveyed' ? '조사 기록 · 일부 기간' : '조사 기록'}</summary>
                <ul className="mt-2 space-y-2">
                  {survey.records.map((record, index) => (
                    <li key={index} className="flex flex-wrap gap-x-2">
                      <span className="font-medium text-foreground">{record.platform}</span>
                      <span className="tabular-nums">{formatDateRange(record.range)}</span>
                      <span>확인일 <time dateTime={record.checkedAt}>{formatDate(record.checkedAt)}</time></span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        ))}
      </div>
    </section>
  )
}
