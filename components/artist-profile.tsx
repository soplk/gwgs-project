import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { formatDate } from '@/lib/diary'
import type { Artist, PeriodId, PeriodOption, Song } from '@/lib/types'
import { PeriodSelector } from '@/components/period-selector'

interface ArtistProfileProps {
  artist: Artist
  songs: Song[]
  song: Song | null
  onSongChange: (songId: string) => void
  period: PeriodId
  periods: PeriodOption[]
  onPeriodChange: (period: PeriodId) => void
}

export function ArtistProfile({ artist, songs, song, onSongChange, period, periods, onPeriodChange }: ArtistProfileProps) {
  const songSelectId = useId()
  const coverage = song?.coverage ?? artist.coverage
  const meta = [
    { label: '데뷔', value: formatDate(artist.debutDate) },
    { label: '소속사', value: artist.agency ?? '미확인' },
    {
      label: '자료 수록 기간',
      value: coverage
        ? `${formatDate(coverage.start)} – ${formatDate(coverage.end)}`
        : '수록된 자료 없음',
    },
    ...(song ? [{ label: '자료 확인일', value: formatDate(song.checkedAt) }] : []),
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
      <div className="flex flex-wrap items-end gap-3">
        {songs.length > 1 && song ? (
          <div className="flex min-w-40 flex-col gap-1 text-sm text-muted-foreground">
            <label htmlFor={songSelectId}>곡 선택</label>
            <span className="relative">
              <select
                id={songSelectId}
                value={song.id}
                onChange={(event) => onSongChange(event.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-card pr-9 pl-3.5 text-base font-medium text-foreground hover:border-subtle/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {songs.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
            </span>
          </div>
        ) : (
          <dl className="flex min-w-40 flex-col gap-1">
            <dt className="text-sm text-muted-foreground">곡</dt>
            <dd className="flex min-h-10 items-center rounded-lg border border-border bg-card px-3.5 font-medium">
              {song?.title ?? '등록된 곡이 없습니다.'}
            </dd>
          </dl>
        )}
        {periods.length > 1 && (
          <PeriodSelector key={song?.id ?? artist.id} options={periods} value={period} onChange={onPeriodChange} />
        )}
      </div>
    </section>
  )
}
