import { ArrowUpRight, Info } from 'lucide-react'
import { activityDateLabels, statusLabels } from '@/data/activities'
import { formatDate, formatMonthDay, formatNumber, getAdjacentObservations, weekday } from '@/lib/diary'
import type { Activity, ActivitySource, MelonObservation } from '@/lib/types'

interface ActivityDetailProps {
  activity: Activity
  melonObservations: MelonObservation[] | null
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="text-[13px] font-semibold text-muted-foreground">{title}</h4>
      {children}
    </div>
  )
}

function SourceList({ sources }: { sources: readonly ActivitySource[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
      {sources.map((source, index) => (
        <li key={index} className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className={source.title ? 'text-[15px] font-medium text-foreground' : 'text-[15px] text-subtle'}>
              {source.title ?? '제목 미확인'}
            </p>
            <p className="mt-0.5 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
              <span>{source.outlet}</span>
              <span className="tabular-nums">
                게시일 {source.publishedAt ? <time dateTime={source.publishedAt}>{formatDate(source.publishedAt)}</time> : '미확인'}
              </span>
            </p>
          </div>
          {source.url ? (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-10 shrink-0 items-center gap-1 self-start rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:self-auto"
            >
              원문 보기
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(새 탭에서 열림)</span>
            </a>
          ) : (
            <span className="shrink-0 self-start rounded-md border border-dashed border-subtle/50 px-2.5 py-1.5 text-sm text-muted-foreground sm:self-auto">
              출처 확인 필요
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function ActivityDetail({ activity, melonObservations }: ActivityDetailProps) {
  const adjacent = melonObservations ? getAdjacentObservations(activity.date, melonObservations) : null
  const officialSources = activity.officialSources ?? []

  return (
    <div className="mx-3 mb-3 flex flex-col gap-5 border-t border-primary/15 pt-4 sm:mx-4 sm:mb-4">
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="text-[13px] text-subtle">{activityDateLabels[activity.status]}</dt>
          <dd className="font-medium text-foreground tabular-nums">
            <time dateTime={activity.date}>{formatDate(activity.date)} ({weekday(activity.date)})</time>
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-[13px] text-subtle">진행 상태</dt>
          <dd className="font-medium text-foreground">{statusLabels[activity.status]}</dd>
        </div>
      </dl>

      <DetailBlock title="활동 내용">
        <p className="text-base leading-relaxed text-foreground text-pretty">{activity.detail}</p>
        {activity.caveat && (
          <p className="flex items-start gap-1.5 text-sm leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-subtle" aria-hidden="true" />
            {activity.caveat}
          </p>
        )}
      </DetailBlock>

      {activity.interpretation && (
        <DetailBlock title="매체의 해석">
          <p className="border-l-2 border-primary/30 pl-3 text-[15px] leading-relaxed text-foreground text-pretty">
            {activity.interpretation}
          </p>
        </DetailBlock>
      )}

      {adjacent && (
        <DetailBlock title="연결 지표 · 멜론 일간 순위">
          {adjacent.before || adjacent.after ? (
            <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-border bg-card">
              {[
                { label: '직전 관측', obs: adjacent.before },
                { label: '직후 관측', obs: adjacent.after },
              ].map(({ label, obs }, index) => (
                <div key={label} className={index === 1 ? 'border-l border-border px-3 py-2.5' : 'px-3 py-2.5'}>
                  <p className="text-xs text-subtle">
                    {label}
                    {obs && <span className="ml-1 tabular-nums">{formatMonthDay(obs.date)}</span>}
                  </p>
                  <p className="mt-0.5 text-[17px] font-semibold text-foreground tabular-nums">
                    {obs ? `${obs.rank}위` : <span className="text-sm font-normal text-subtle">관측값 없음</span>}
                  </p>
                  {obs && (
                    <p className="text-xs text-muted-foreground tabular-nums">{formatNumber(obs.dailyUsers, '명')}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-subtle">연결된 순위 관측값이 없어요.</p>
          )}
        </DetailBlock>
      )}

      {officialSources.length > 0 && (
        <DetailBlock title="공식 기록">
          <SourceList sources={officialSources} />
        </DetailBlock>
      )}
      {activity.articles.length > 0 && (
        <DetailBlock title="관련 보도">
          <SourceList sources={activity.articles} />
        </DetailBlock>
      )}
      {officialSources.length === 0 && activity.articles.length === 0 && (
        <DetailBlock title="출처">
          <p className="text-sm text-subtle">출처 확인 필요</p>
        </DetailBlock>
      )}
    </div>
  )
}
