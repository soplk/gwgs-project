'use client'

import { useEffect, useRef, useState } from 'react'
import { categoryLabels } from '@/data/activities'
import { formatDate, formatMonthDay, formatNumber, toTime } from '@/lib/diary'
import type { Activity, ISODate, MelonChartData } from '@/lib/types'
import { useElementWidth } from '@/hooks/use-element-width'
import { cn } from '@/lib/utils'
import { ChartTooltip } from '@/components/chart-tooltip'
import { CategoryIcon } from '@/components/activity-meta'
import { PanelSection } from '@/components/performance-panel'

interface MelonChartProps {
  melon: MelonChartData | null
  periodLabel: string
  range: { start: ISODate; end: ISODate }
  markers: Activity[]
  selectedActivityId: string | null
  onMarkerSelect: (id: string) => void
}

const M = { top: 18, right: 22, left: 40 }
const PLOT_H = 196
const LANE_GAP = 14
const LANE_H = 34
const AXIS_H = 26
const HEIGHT = M.top + PLOT_H + LANE_GAP + LANE_H + AXIS_H
const Y_TICKS = [1, 20, 40, 60, 80, 100]
const MIN_TICK_GAP = 40

export function MelonChart({ melon, periodLabel, range, markers, selectedActivityId, onMarkerSelect }: MelonChartProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const [hoveredDate, setHoveredDate] = useState<ISODate | null>(null)
  const [openGroup, setOpenGroup] = useState<ISODate | null>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const startT = toTime(range.start)
  const endT = toTime(range.end)
  const innerW = Math.max(width - M.left - M.right, 1)
  const x = (date: ISODate) => M.left + ((toTime(date) - startT) / Math.max(endT - startT, 1)) * innerW
  const y = (rank: number) => M.top + ((rank - 1) / 99) * PLOT_H
  const laneY = M.top + PLOT_H + LANE_GAP
  const laneMid = laneY + LANE_H / 2

  const observations = (melon?.observations ?? [])
    .filter((o) => o.date >= range.start && o.date <= range.end)
    .sort((a, b) => a.date.localeCompare(b.date))

  const groups = Object.entries(
    markers
      .filter((m) => m.date >= range.start && m.date <= range.end)
      .reduce<Record<ISODate, Activity[]>>((acc, m) => {
        ;(acc[m.date] ??= []).push(m)
        return acc
      }, {}),
  ).sort(([a], [b]) => a.localeCompare(b))

  const selectedDate = markers.find((m) => m.id === selectedActivityId)?.date ?? null

  const tickCandidates = Array.from(
    new Set([range.start, ...observations.map((o) => o.date), ...groups.map(([d]) => d), range.end]),
  ).sort()
  const ticks: ISODate[] = []
  for (const date of tickCandidates) {
    const last = ticks[ticks.length - 1]
    if (!last || x(date) - x(last) >= MIN_TICK_GAP) ticks.push(date)
    else if (date === range.end) ticks[ticks.length - 1] = date
  }

  useEffect(() => {
    if (!openGroup) return
    function close(event: PointerEvent) {
      if (!popoverRef.current?.contains(event.target as Node)) setOpenGroup(null)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenGroup(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [openGroup])

  function handleGroup(date: ISODate, items: Activity[]) {
    if (items.length === 1) {
      setOpenGroup(null)
      onMarkerSelect(items[0].id)
    } else {
      setOpenGroup((current) => (current === date ? null : date))
    }
  }

  const hovered = observations.find((o) => o.date === hoveredDate) ?? null
  const openItems = groups.find(([d]) => d === openGroup)?.[1] ?? null

  return (
    <PanelSection
      title="멜론 일간 순위"
      description={
        <>
          대상 곡 <span className="font-medium text-foreground">{melon?.song ?? '미확인'}</span>
          <span className="mx-1.5 text-border" aria-hidden="true">
            |
          </span>
          {periodLabel}
        </>
      }
    >
      <div ref={ref} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`멜론 일간 순위 관측 ${observations.length}건, 활동 기록 ${groups.length}개 날짜`}
            className="block overflow-visible"
          >
            {Y_TICKS.map((tick) => (
              <g key={tick}>
                <line
                  x1={M.left}
                  x2={width - M.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-border"
                  strokeDasharray={tick === 1 ? undefined : '2 4'}
                />
                <text
                  x={M.left - 10}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-subtle text-[11px] tabular-nums"
                >
                  {tick}위
                </text>
              </g>
            ))}

            {selectedDate && (
              <line
                x1={x(selectedDate)}
                x2={x(selectedDate)}
                y1={M.top}
                y2={laneMid}
                className="stroke-primary/50"
                strokeDasharray="3 3"
              />
            )}

            <rect x={M.left - 6} y={laneY} width={innerW + 12} height={LANE_H} rx={8} className="fill-muted" />
            <text x={M.left - 10} y={laneMid} dy="0.32em" textAnchor="end" className="fill-subtle text-[11px]">
              활동
            </text>

            {groups.map(([date, items]) => {
              const cx = x(date)
              const active = date === selectedDate || date === openGroup
              const label =
                items.length === 1
                  ? `${formatDate(date)} ${items[0].title}, 활동 상세 열기`
                  : `${formatDate(date)} 활동 ${items.length}건 목록 열기`
              return (
                <g
                  key={date}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  aria-haspopup={items.length > 1 ? 'menu' : undefined}
                  onClick={() => handleGroup(date, items)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleGroup(date, items)
                    }
                  }}
                  className="group cursor-pointer outline-none"
                >
                  <rect x={cx - 14} y={laneY} width={28} height={LANE_H} fill="transparent" />
                  <rect
                    x={cx - 5.5}
                    y={laneMid - 5.5}
                    width={11}
                    height={11}
                    transform={`rotate(45 ${cx} ${laneMid})`}
                    strokeWidth={1.5}
                    className={cn(
                      'transition-colors duration-200 group-focus-visible:stroke-ring',
                      active
                        ? 'fill-primary stroke-primary'
                        : 'fill-card stroke-subtle group-hover:stroke-primary',
                    )}
                  />
                  {items.length > 1 && (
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

            {observations.map((o) => {
              const cx = x(o.date)
              const cy = y(o.rank)
              const active = hoveredDate === o.date
              return (
                <g
                  key={o.date}
                  role="button"
                  tabIndex={0}
                  aria-label={`${formatDate(o.date)} ${o.rank}위, 일간 이용자 ${formatNumber(o.dailyUsers, '명')}`}
                  onMouseEnter={() => setHoveredDate(o.date)}
                  onMouseLeave={() => setHoveredDate(null)}
                  onFocus={() => setHoveredDate(o.date)}
                  onBlur={() => setHoveredDate(null)}
                  onClick={() => setHoveredDate((d) => (d === o.date ? null : o.date))}
                  className="group cursor-pointer outline-none"
                >
                  <circle cx={cx} cy={cy} r={13} fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={active ? 6.5 : 5}
                    strokeWidth={2}
                    className={cn(
                      'stroke-primary transition-all duration-200 group-focus-visible:stroke-ring',
                      active ? 'fill-primary' : 'fill-card',
                    )}
                  />
                  <text
                    x={cx}
                    y={cy - 11}
                    textAnchor="middle"
                    className={cn(
                      'text-[11px] font-semibold tabular-nums',
                      active ? 'fill-primary' : 'fill-foreground',
                    )}
                  >
                    {o.rank}
                  </text>
                </g>
              )
            })}

            {ticks.map((date) => (
              <text
                key={date}
                x={x(date)}
                y={HEIGHT - 6}
                textAnchor="middle"
                className={cn(
                  'text-[11px] tabular-nums',
                  date === selectedDate ? 'fill-primary font-semibold' : 'fill-subtle',
                )}
              >
                {formatMonthDay(date)}
              </text>
            ))}
          </svg>
        )}

        {width > 0 && observations.length === 0 && (
          <div
            className="absolute flex items-center justify-center"
            style={{ left: M.left, right: M.right, top: M.top, height: PLOT_H }}
          >
            <p className="rounded-md bg-card px-3 py-1.5 text-sm text-muted-foreground">
              이 기간에 확인한 순위가 없어요.
            </p>
          </div>
        )}

        {hovered && (
          <ChartTooltip observation={hovered} x={x(hovered.date)} y={y(hovered.rank)} containerWidth={width} />
        )}

        {openGroup && openItems && (
          <div
            ref={popoverRef}
            role="menu"
            aria-label={`${formatDate(openGroup)} 활동 목록`}
            className="absolute z-20 w-60 rounded-lg border border-border bg-popover p-1.5 shadow-[0_8px_24px_-12px_rgba(25,35,59,0.22)] animate-in fade-in-0 zoom-in-95 duration-150"
            style={{
              left: Math.min(Math.max(x(openGroup) - 120, 0), width - 240),
              bottom: HEIGHT - laneY + 6,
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

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border-2 border-primary bg-card" aria-hidden="true" />
          순위 관측값
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rotate-45 border-[1.5px] border-subtle bg-card" aria-hidden="true" />
          활동 기록 (누르면 상세로 이동)
        </span>
        <span className="text-subtle">관측일만 표시 · 선으로 잇지 않음</span>
      </div>

      {observations.length > 0 && (
        <table className="mt-4 w-full text-sm">
          <caption className="sr-only">멜론 일간 순위 관측값</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs text-subtle">
              <th scope="col" className="py-2 font-medium">
                관측일
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                일간 순위
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                일간 이용자
              </th>
            </tr>
          </thead>
          <tbody>
            {observations.map((o) => (
              <tr
                key={o.date}
                onMouseEnter={() => setHoveredDate(o.date)}
                onMouseLeave={() => setHoveredDate(null)}
                className={cn(
                  'border-b border-border last:border-0 transition-colors duration-150',
                  hoveredDate === o.date && 'bg-accent',
                )}
              >
                <td className="py-2.5 text-muted-foreground tabular-nums">{formatDate(o.date)}</td>
                <td className="py-2.5 text-right font-semibold text-foreground tabular-nums">{o.rank}위</td>
                <td className="py-2.5 text-right text-foreground tabular-nums">{formatNumber(o.dailyUsers, '명')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </PanelSection>
  )
}
