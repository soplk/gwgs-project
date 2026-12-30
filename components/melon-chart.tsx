'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { categoryLabels } from '@/data/activities'
import { type CategoryFilter, filterByCategory, formatDate, formatMonthDay, formatNumber, toTime } from '@/lib/diary'
import { getDateAtFraction, getInclusiveDayCount, getMelonSeriesSegments } from '@/lib/melon'
import type { Activity, DateRange, ISODate, MelonChartData } from '@/lib/types'
import { useElementWidth } from '@/hooks/use-element-width'
import { cn } from '@/lib/utils'
import { CategoryIcon } from '@/components/activity-meta'
import { MelonAnalysisControls, MelonAnalysisSummary } from '@/components/melon-analysis-range'
import { MelonObservationDetail, melonRankLabel } from '@/components/melon-observation-detail'
import { PanelSection } from '@/components/performance-panel'

interface MelonChartProps {
  melon: MelonChartData | null
  songTitle: string
  periodLabel: string
  range: DateRange
  analysisRange: DateRange | null
  onAnalysisRangeChange: (range: DateRange | null) => void
  observationDate: ISODate | null
  onObservationChange: (date: ISODate | null) => void
  markers: Activity[]
  activityCategory: CategoryFilter
  visibleActivityIds: ReadonlySet<string>
  selectedActivityId: string | null
  onMarkerSelect: (id: string) => void
}

const M = { top: 30, right: 24, left: 64 }
const LANE_GAP = 14
const LANE_H = 34
const AXIS_H = 26
const RANK_TICKS = [1, 25, 50, 75, 100]
const MIN_TICK_GAP = 40
const DRAG_THRESHOLD = 5
const SERIES = [
  { metric: 'sevenDayAverage', label: '7일 이동평균', style: 'stroke-chart-average', dash: '5 4' },
  { metric: 'dailyUsers', label: '일간 이용자 수', style: 'stroke-chart-users', dash: undefined },
  { metric: 'rank', label: '일간 순위', style: 'stroke-chart-rank', dash: undefined },
] as const

function userTickStep(max: number) {
  const interval = Math.max(max / 4, 1)
  const order = 10 ** Math.floor(Math.log10(interval))
  const factor = [1, 2, 2.5, 5, 10].find((value) => value * order >= interval) ?? 10
  return Math.ceil(factor * order)
}

export function MelonChart({
  melon,
  songTitle,
  periodLabel,
  range,
  analysisRange,
  onAnalysisRangeChange,
  observationDate,
  onObservationChange,
  markers,
  activityCategory,
  visibleActivityIds,
  selectedActivityId,
  onMarkerSelect,
}: MelonChartProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const detailId = useId()
  const menuId = useId()
  const [openGroup, setOpenGroup] = useState<ISODate | null>(null)
  const [dragPreview, setDragPreview] = useState<DateRange | null>(null)
  const drag = useRef<{ pointerId: number; clientX: number; date: ISODate; moved: boolean } | null>(null)
  const suppressDragClick = useRef(false)
  const popoverRef = useRef<HTMLDivElement>(null)
  const menuTrigger = useRef<SVGGElement | null>(null)
  const detailHeading = useRef<HTMLHeadingElement>(null)
  const detailTrigger = useRef<HTMLElement | SVGElement | null>(null)

  const startT = toTime(range.start)
  const endT = toTime(range.end)
  const innerW = Math.max(width - M.left - M.right, 1)
  const x = (date: ISODate) =>
    M.left + (endT === startT ? 0.5 : (toTime(date) - startT) / (endT - startT)) * innerW
  const highlight = dragPreview ?? analysisRange
  const halfDay = innerW / Math.max(getInclusiveDayCount(range) - 1, 1) / 2
  const bandStart = highlight ? Math.max(M.left, x(highlight.start) - halfDay) : M.left
  const bandEnd = highlight ? Math.min(M.left + innerW, x(highlight.end) + halfDay) : M.left

  const observations = (melon?.observations ?? [])
    .filter((o) => o.date >= range.start && o.date <= range.end)
  const observation = observations.find(({ date }) => date === observationDate)
  const observationsByDate = new Map(observations.map((entry) => [entry.date, entry]))
  const hasUsers = observations.some(({ dailyUsers }) => dailyUsers !== null)
  const hasAverage = observations.some(({ sevenDayAverage }) => sevenDayAverage !== null)
  const rankedCount = observations.filter(({ rank }) => rank !== null).length
  const usersHeight = hasUsers || hasAverage ? 164 : 52
  const rankHeight = rankedCount ? 112 : 52
  const rankTop = M.top + usersHeight + 38
  const rankBottom = rankTop + rankHeight
  const rankY = (rank: number) => rankTop + ((rank - 1) / 99) * rankHeight
  const laneY = rankBottom + LANE_GAP
  const laneMid = laneY + LANE_H / 2
  const chartHeight = laneY + LANE_H + AXIS_H
  const mostUsers = observations.reduce((max, entry) => Math.max(max, entry.dailyUsers ?? 0, entry.sevenDayAverage ?? 0), 0)
  const step = userTickStep(mostUsers)
  const userTicks = [0, step, step * 2, step * 3, step * 4]
  const usersY = (users: number) => M.top + usersHeight - (users / (step * 4)) * usersHeight

  const periodMarkers = markers.filter(({ date }) => date >= range.start && date <= range.end)
  const groups = Object.entries(
    filterByCategory(periodMarkers, activityCategory).reduce<Record<ISODate, Activity[]>>((byDate, marker) => {
      ;(byDate[marker.date] ??= []).push(marker)
      return byDate
    }, {}),
  ).sort(([a], [b]) => a.localeCompare(b)).map(([date, items]) => ({
    date,
    total: items.length,
    items: items.filter(({ id }) => visibleActivityIds.has(id)),
  }))

  const selectedDate = periodMarkers.find(({ id }) => id === selectedActivityId && visibleActivityIds.has(id))?.date ?? null
  const openItems = groups.find(({ date }) => date === openGroup)?.items ?? []
  const showMenu = openGroup !== null && openItems.length > 1
  const hasMutedMarkers = groups.some(({ items }) => items.length === 0)

  const tickCandidates = Array.from(
    new Set([range.start, ...observations.map((o) => o.date), ...periodMarkers.map(({ date }) => date), range.end]),
  ).sort()
  const ticks: ISODate[] = []
  for (const date of tickCandidates) {
    const last = ticks[ticks.length - 1]
    if (!last || x(date) - x(last) >= MIN_TICK_GAP) ticks.push(date)
    else if (date === range.end) ticks[ticks.length - 1] = date
  }

  useEffect(() => {
    if (!showMenu) {
      if (openGroup) setOpenGroup(null)
      return
    }
    popoverRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
    function close(event: PointerEvent) {
      if (event.target instanceof Node
        && !popoverRef.current?.contains(event.target)
        && !menuTrigger.current?.contains(event.target)) setOpenGroup(null)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [openGroup, showMenu])

  useEffect(() => {
    if (observationDate) detailHeading.current?.focus()
  }, [observationDate])

  function openObservation(date: ISODate, trigger: HTMLElement | SVGElement) {
    detailTrigger.current = trigger
    if (date === observationDate) detailHeading.current?.focus()
    onObservationChange(date)
  }

  function closeObservation() {
    onObservationChange(null)
    detailTrigger.current?.focus()
  }

  function dateAtPointer(event: ReactPointerEvent<SVGSVGElement>) {
    const { left } = event.currentTarget.getBoundingClientRect()
    return getDateAtFraction(range, (event.clientX - left - M.left) / innerW)
  }

  function startDrag(event: ReactPointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) return
    suppressDragClick.current = false
    const { left, top } = event.currentTarget.getBoundingClientRect()
    const localX = event.clientX - left
    const localY = event.clientY - top
    if (localX < M.left - 8 || localX > M.left + innerW + 8 || localY < M.top - 8 || localY > rankBottom + 8) return
    drag.current = { pointerId: event.pointerId, clientX: event.clientX, date: dateAtPointer(event), moved: false }
    // Capture on the hit element so a normal point click still reaches its button.
    if (event.target instanceof SVGElement) event.target.setPointerCapture(event.pointerId)
  }

  function draggedRange(event: ReactPointerEvent<SVGSVGElement>, anchor: ISODate): DateRange {
    const date = dateAtPointer(event)
    return anchor <= date ? { start: anchor, end: date } : { start: date, end: anchor }
  }

  function moveDrag(event: ReactPointerEvent<SVGSVGElement>) {
    const active = drag.current
    if (!active || active.pointerId !== event.pointerId) return
    if (!active.moved) {
      if (Math.abs(event.clientX - active.clientX) < DRAG_THRESHOLD) return
      active.moved = true
    }
    const next = draggedRange(event, active.date)
    setDragPreview((previous) => previous?.start === next.start && previous.end === next.end ? previous : next)
  }

  function endDrag(event: ReactPointerEvent<SVGSVGElement>) {
    const active = drag.current
    if (!active || active.pointerId !== event.pointerId) return
    drag.current = null
    if (!active.moved) return
    suppressDragClick.current = true
    setDragPreview(null)
    onAnalysisRangeChange(draggedRange(event, active.date))
  }

  function cancelDrag(event: ReactPointerEvent<SVGSVGElement>) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    setDragPreview(null)
  }

  function handleGroup(date: ISODate, items: Activity[], trigger: SVGGElement) {
    if (items.length === 1) {
      setOpenGroup(null)
      onMarkerSelect(items[0].id)
    } else {
      menuTrigger.current = trigger
      setOpenGroup((current) => (current === date ? null : date))
    }
  }

  function handleMenuKeys(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpenGroup(null)
      menuTrigger.current?.focus()
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'))
    const current = buttons.findIndex((button) => button === document.activeElement)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
    buttons[next]?.focus()
  }

  return (
    <PanelSection
      title="멜론 일간 이용자 수와 순위"
      description={
        <>
          <span className="font-semibold text-foreground">{songTitle}</span> · {periodLabel}
        </>
      }
      aside={(hasUsers || hasAverage || rankedCount > 0 || groups.length > 0) && (
        <div role="group" aria-label="차트 범례" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground sm:pt-1.5">
          {hasUsers && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-[3px] border-chart-users" aria-hidden="true" />
              일간 이용자 수
            </span>
          )}
          {hasAverage && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-chart-average" aria-hidden="true" />
              7일 이동평균
            </span>
          )}
          {rankedCount > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border-2 border-chart-rank bg-card" aria-hidden="true" />
              일간 순위
            </span>
          )}
          {groups.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="size-2 rotate-45 border-[1.5px] border-subtle bg-card" aria-hidden="true" />
              활동 기록
            </span>
          )}
          {hasMutedMarkers && (
            <span className="flex items-center gap-1.5">
              <span className="size-2 rotate-45 border border-dashed border-subtle bg-card" aria-hidden="true" />
              목록 범위 밖
            </span>
          )}
        </div>
      )}
    >
      <MelonAnalysisControls
        key={periodLabel}
        limits={range}
        selection={analysisRange}
        onChange={onAnalysisRangeChange}
      />

      <div ref={ref} className="relative rounded-xl bg-background" style={{ height: chartHeight }}>
        {width > 0 && (
          <svg
            width={width}
            height={chartHeight}
            role="group"
            aria-label={`멜론 일간 차트, 순위 관측 ${rankedCount}건, 활동 기록 ${groups.length}개 날짜`}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
            onClickCapture={(event) => {
              if (event.detail > 0 && suppressDragClick.current) {
                event.stopPropagation()
                suppressDragClick.current = false
              }
            }}
            className="block touch-pan-y overflow-visible select-none"
          >
            <rect x={M.left} y={M.top} width={innerW} height={rankBottom - M.top} fill="transparent" className="cursor-crosshair" />
            {highlight && (
              <rect
                data-analysis-band
                aria-hidden="true"
                x={bandStart}
                y={M.top}
                width={bandEnd - bandStart}
                height={laneY + LANE_H - M.top}
                className="pointer-events-none fill-primary/10 stroke-primary/25"
              />
            )}
            <text x={M.left} y={M.top - 12} className="fill-muted-foreground text-xs font-semibold">
              이용자 수 (명)
            </text>
            {(hasUsers || hasAverage) && userTicks.map((tick) => (
              <g key={tick}>
                <line
                  x1={M.left}
                  x2={width - M.right}
                  y1={usersY(tick)}
                  y2={usersY(tick)}
                  className="stroke-border"
                  strokeDasharray={tick === 0 ? undefined : '2 4'}
                />
                <text x={M.left - 10} y={usersY(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-xs tabular-nums">
                  {formatNumber(tick)}
                </text>
              </g>
            ))}

            <text x={M.left} y={rankTop - 12} className="fill-muted-foreground text-xs font-semibold">
              일간 순위
            </text>
            {rankedCount > 0 && RANK_TICKS.map((tick) => (
              <g key={tick}>
                <line
                  x1={M.left}
                  x2={width - M.right}
                  y1={rankY(tick)}
                  y2={rankY(tick)}
                  className="stroke-border"
                  strokeDasharray={tick === 1 ? undefined : '2 4'}
                />
                <text
                  x={M.left - 10}
                  y={rankY(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-subtle text-[11px] tabular-nums"
                >
                  {tick}위
                </text>
              </g>
            ))}

            {observationDate && (
              <line
                x1={x(observationDate)}
                x2={x(observationDate)}
                y1={M.top}
                y2={rankBottom}
                className="pointer-events-none stroke-primary/50"
              />
            )}
            {selectedDate && (
              <line
                x1={x(selectedDate)}
                x2={x(selectedDate)}
                y1={laneY}
                y2={laneMid}
                className="stroke-primary/50"
                strokeDasharray="3 3"
              />
            )}

            <rect x={M.left - 6} y={laneY} width={innerW + 12} height={LANE_H} rx={8} className="fill-secondary" />
            <text x={M.left - 10} y={laneMid} dy="0.32em" textAnchor="end" className="fill-subtle text-[11px]">
              활동
            </text>

            {groups.map(({ date, total, items }) => {
              const cx = x(date)
              const diamond = {
                x: cx - 5.5,
                y: laneMid - 5.5,
                width: 11,
                height: 11,
                transform: `rotate(45 ${cx} ${laneMid})`,
                strokeWidth: 1.5,
              }
              if (items.length === 0) {
                const mutedLabel = `${formatDate(date)} 활동 ${total}건, 목록 범위 밖`
                return (
                  <g key={date} role="img" aria-label={mutedLabel}>
                    <title>{mutedLabel}</title>
                    <rect {...diamond} strokeDasharray="2 2" className="fill-card stroke-subtle/70" />
                  </g>
                )
              }
              const active = date === selectedDate || date === openGroup
              const hasMenu = items.length > 1
              const label =
                hasMenu ? `${formatDate(date)} 활동 ${items.length}건 목록 열기`
                  : `${formatDate(date)} ${items[0].title}, 활동 상세 열기`
              return (
                <g
                  key={date}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  aria-haspopup={hasMenu ? 'menu' : undefined}
                  aria-expanded={hasMenu ? date === openGroup : undefined}
                  aria-controls={date === openGroup ? menuId : undefined}
                  onClick={(event) => handleGroup(date, items, event.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleGroup(date, items, e.currentTarget)
                    }
                  }}
                  className="group cursor-pointer outline-none"
                >
                  <rect x={cx - 14} y={laneY} width={28} height={LANE_H} fill="transparent" />
                  <rect
                    {...diamond}
                    className={cn(
                      'transition-colors duration-200 group-focus-visible:stroke-ring group-focus-visible:stroke-[3px]',
                      active
                        ? 'fill-primary stroke-primary'
                        : 'fill-card stroke-subtle group-hover:stroke-primary',
                    )}
                  />
                  {hasMenu && (
                    <text
                      x={cx + 9}
                      y={laneMid - 8}
                      className={cn('text-[10px] font-semibold', active ? 'fill-primary' : 'fill-muted-foreground')}
                    >
                      {items.length}
                    </text>
                  )}
                </g>
              )
            })}

            {SERIES.map(({ metric, label, style, dash }) => {
              const segments = getMelonSeriesSegments(observations, metric)
              const y = metric === 'rank' ? rankY : usersY
              return (
                <g key={metric} data-series={metric}>
                  {segments.filter((segment) => segment.length > 1).map((segment) => (
                    <polyline
                      key={segment[0].date}
                      points={segment.map(({ date, value }) => `${x(date)},${y(value)}`).join(' ')}
                      fill="none"
                      strokeWidth={metric === 'dailyUsers' ? 3 : 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={dash}
                      className={cn('pointer-events-none', style)}
                    />
                  ))}
                  {segments.flat().map(({ date, value }) => {
                    const active = observationDate === date
                    const primaryPoint = metric === 'dailyUsers'
                      || (metric === 'rank' && observationsByDate.get(date)?.dailyUsers === null)
                    const valueLabel = formatNumber(Math.round(value), metric === 'rank' ? '위' : '명')
                    return (
                      <g
                        key={date}
                        role="button"
                        tabIndex={primaryPoint ? 0 : -1}
                        aria-label={`${formatDate(date)} ${label} ${valueLabel}, 관측 상세 열기`}
                        aria-expanded={active}
                        aria-controls={active ? detailId : undefined}
                        onClick={(event) => openObservation(date, event.currentTarget)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            openObservation(date, event.currentTarget)
                          }
                        }}
                        className="group cursor-pointer outline-none"
                      >
                        <circle cx={x(date)} cy={y(value)} r={9} fill="transparent" />
                        <circle
                          cx={x(date)}
                          cy={y(value)}
                          r={active ? 5.5 : 3.5}
                          strokeWidth={2}
                          className={cn(
                            'pointer-events-none group-hover:stroke-[3px] group-focus-visible:stroke-[4px]',
                            style,
                            active ? 'fill-accent' : 'fill-card',
                          )}
                        />
                      </g>
                    )
                  })}
                </g>
              )
            })}

            {ticks.map((date) => (
              <text
                key={date}
                x={x(date)}
                y={chartHeight - 6}
                textAnchor="middle"
                className={cn(
                  'text-[11px] tabular-nums',
                  date === observationDate ? 'fill-primary font-semibold' : 'fill-subtle',
                )}
              >
                {formatMonthDay(date)}
              </text>
            ))}
          </svg>
        )}

        {width > 0 && !hasUsers && (
          <div
            className="pointer-events-none absolute flex items-center justify-center"
            style={{ left: M.left, right: M.right, top: M.top, height: usersHeight }}
          >
            <p className="rounded-lg bg-card px-3 py-1.5 text-center text-sm text-muted-foreground">
              이 기간에 확인한 이용자 수가 없어요.
            </p>
          </div>
        )}

        {width > 0 && rankedCount === 0 && (
          <div
            className="pointer-events-none absolute flex items-center justify-center"
            style={{ left: M.left, right: M.right, top: rankTop, height: rankHeight }}
          >
            <p className="rounded-lg bg-card px-3 py-1.5 text-center text-sm text-muted-foreground">
              이 기간에 확인한 순위가 없어요.
            </p>
          </div>
        )}

        {openGroup && showMenu && (
          <div
            id={menuId}
            ref={popoverRef}
            role="menu"
            aria-label={`${formatDate(openGroup)} 활동 목록`}
            onKeyDown={handleMenuKeys}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget) && !menuTrigger.current?.contains(event.relatedTarget)) {
                setOpenGroup(null)
              }
            }}
            className="absolute z-20 w-60 rounded-xl border border-input bg-popover p-1.5 shadow-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150"
            style={{
              left: Math.max(0, Math.min(x(openGroup) - 120, width - 240)),
              bottom: chartHeight - laneY + 6,
            }}
          >
            <p className="px-2 pt-1 pb-1.5 text-xs text-subtle tabular-nums">
              {formatDate(openGroup)} · 활동 {openItems.length}건
            </p>
            {openItems.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  setOpenGroup(null)
                  onMarkerSelect(item.id)
                }}
                className="flex min-h-11 w-full flex-col items-start justify-center rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
              >
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CategoryIcon category={item.category} className="size-3" />
                  {categoryLabels[item.category]}
                </span>
                <span className="text-sm font-medium text-foreground">{item.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <MelonAnalysisSummary
        range={analysisRange ?? range}
        selected={analysisRange !== null}
        observations={observations}
      />

      {observation && (
        <MelonObservationDetail id={detailId} observation={observation} headingRef={detailHeading} onClose={closeObservation} />
      )}

      {observations.length > 0 && (
        <table className="mt-5 w-full overflow-hidden rounded-xl text-sm ring-1 ring-inset ring-border">
          <caption className="sr-only">멜론 일간 관측값</caption>
          <thead>
            <tr className="border-b border-border bg-muted text-left text-xs text-muted-foreground">
              <th scope="col" className="py-3 pl-3.5 font-semibold">
                관측일
              </th>
              <th scope="col" className="py-3 text-right font-semibold">
                일간 순위
              </th>
              <th scope="col" className="py-3 pr-3.5 text-right font-semibold">
                일간 이용자 수
              </th>
            </tr>
          </thead>
          <tbody>
            {observations.map((o) => (
              <tr
                key={o.date}
                className={cn(
                  'border-b border-border last:border-0 transition-colors duration-150',
                  observationDate === o.date && 'bg-accent',
                )}
              >
                <th scope="row" className="py-1 pl-2 text-left font-medium tabular-nums">
                  <button
                    type="button"
                    aria-label={`${formatDate(o.date)} 관측 상세 열기`}
                    aria-expanded={observationDate === o.date}
                    aria-controls={observationDate === o.date ? detailId : undefined}
                    onClick={(event) => openObservation(o.date, event.currentTarget)}
                    className="min-h-8 rounded px-1.5 text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <time dateTime={o.date}>{formatDate(o.date)}</time>
                  </button>
                </th>
                <td className="py-2.5 text-right font-semibold text-foreground tabular-nums">{melonRankLabel(o)}</td>
                <td className="py-2.5 pr-3.5 text-right text-foreground tabular-nums">{formatNumber(o.dailyUsers, '명')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </PanelSection>
  )
}
