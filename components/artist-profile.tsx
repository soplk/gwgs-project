import { formatDate } from '@/lib/diary'
import type { Artist, PeriodId } from '@/lib/types'
import { PeriodSelector } from '@/components/period-selector'

interface ArtistProfileProps {
  artist: Artist
  period: PeriodId
  onPeriodChange: (period: PeriodId) => void
}

export function ArtistProfile({ artist, period, onPeriodChange }: ArtistProfileProps) {
  const meta = [
    { label: '데뷔', value: formatDate(artist.debutDate) },
    { label: '소속사', value: artist.agency ?? '미확인' },
    {
      label: '자료 수록 기간',
      value: artist.coverage
        ? `${formatDate(artist.coverage.start)} – ${formatDate(artist.coverage.end)}`
        : '수록된 자료 없음',
    },
  ]

  return (
    <section aria-labelledby="artist-name" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 id="artist-name" className="text-[28px] leading-tight font-bold tracking-tight text-foreground lg:text-[32px]">
            {artist.nameKo}
          </h1>
          <span className="text-lg font-medium text-muted-foreground">{artist.nameEn}</span>
          {artist.isFictional && (
            <span className="self-center rounded-md border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground">
              가상 데이터 · 디자인 확인용
            </span>
          )}
        </div>
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          {meta.map((item, index) => (
            <div key={item.label} className="flex items-center gap-4">
              {index > 0 && <span className="hidden h-3 w-px bg-border sm:block" aria-hidden="true" />}
              <div className="flex items-center gap-1.5">
                <dt className="text-subtle">{item.label}</dt>
                <dd
                  className={
                    item.value === '미확인' || item.value === '수록된 자료 없음'
                      ? 'text-subtle'
                      : 'font-medium text-foreground tabular-nums'
                  }
                >
                  {item.value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
      <PeriodSelector value={period} onChange={onPeriodChange} />
    </section>
  )
}
