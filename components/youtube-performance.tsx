import { youtubeTypeLabels } from '@/data/performances'
import { formatDate, formatNumber, isInPeriod, median } from '@/lib/diary'
import type { PeriodId, YoutubeContentType, YoutubeData } from '@/lib/types'
import { PanelSection } from '@/components/performance-panel'

interface YoutubePerformanceProps {
  youtube: YoutubeData | null
  period: PeriodId
}

const MAIN_TYPES: YoutubeContentType[] = ['original', 'behind', 'performance']

export function YoutubePerformance({ youtube, period }: YoutubePerformanceProps) {
  const videos = youtube?.videos.filter((v) => isInPeriod(v.publishedAt, period)) ?? []

  function row(type: YoutubeContentType) {
    const list = videos.filter((v) => v.type === type)
    return {
      type,
      label: youtubeTypeLabels[type],
      count: youtube ? list.length : null,
      total: youtube && list.length ? list.reduce((s, v) => s + v.views, 0) : null,
      median: youtube ? median(list.map((v) => v.views)) : null,
    }
  }

  const mainRows = MAIN_TYPES.map(row)
  const shorts = row('shorts')

  function value(v: number | null, unit = '') {
    if (!youtube) return <span className="text-subtle">미확인</span>
    if (v === null) return <span className="text-subtle">-</span>
    return formatNumber(v, unit)
  }

  return (
    <PanelSection
      title="유튜브 콘텐츠"
      description={youtube ? `기준일 ${formatDate(youtube.baseDate)} 누적 조회수` : '기준일 미확인'}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">유튜브 콘텐츠 유형별 조회수</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs text-subtle">
            <th scope="col" className="py-2 font-medium">
              유형
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              편수
            </th>
            <th scope="col" className="hidden py-2 text-right font-medium sm:table-cell">
              합계 조회수
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              중앙값
            </th>
          </tr>
        </thead>
        <tbody>
          {mainRows.map((r) => (
            <tr key={r.type} className="border-b border-border">
              <th scope="row" className="py-2.5 text-left font-medium text-foreground">
                {r.label}
              </th>
              <td className="py-2.5 text-right tabular-nums">{value(r.count, '편')}</td>
              <td className="hidden py-2.5 text-right tabular-nums sm:table-cell">{value(r.total)}</td>
              <td className="py-2.5 text-right font-semibold tabular-nums">{value(r.median)}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={4} className="pt-4 pb-1 text-xs text-subtle">
              쇼츠 · 별도 집계 (일반 영상과 합산하지 않음)
            </td>
          </tr>
          <tr className="bg-muted">
            <th scope="row" className="rounded-l-md py-2.5 pl-2 text-left font-medium text-foreground">
              {shorts.label}
            </th>
            <td className="py-2.5 text-right tabular-nums">{value(shorts.count, '편')}</td>
            <td className="hidden py-2.5 text-right tabular-nums sm:table-cell">{value(shorts.total)}</td>
            <td className="rounded-r-md py-2.5 pr-2 text-right font-semibold tabular-nums">{value(shorts.median)}</td>
          </tr>
        </tbody>
      </table>
    </PanelSection>
  )
}
