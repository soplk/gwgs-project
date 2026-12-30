import { ArrowUpRight, ChevronDown, Disc3 } from 'lucide-react'
import Image from 'next/image'
import { useId } from 'react'
import { formatDate } from '@/lib/diary'
import type { Artist, PeriodId, PeriodOption, Song } from '@/lib/types'
import { cn } from '@/lib/utils'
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

function GroupPhoto({ photo }: { photo: NonNullable<Artist['photo']> }) {
  return (
    <figure className="min-w-0">
      <div className="aspect-video overflow-hidden rounded-lg bg-muted">
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="eager"
          className="block size-full object-cover"
        />
      </div>
      <figcaption className="mt-1.5 flex justify-end text-xs leading-5 text-muted-foreground">
        <a
          href={photo.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${photo.credit} 공식 프로필 (새 탭)`}
          className="inline-flex items-center gap-1 rounded-sm underline underline-offset-2 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {photo.credit}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  )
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
    <section aria-labelledby="artist-name" className="workspace-card flex flex-col justify-between gap-5">
      <div className={cn('grid items-start gap-4', artist.photo && 'sm:grid-cols-[minmax(0,1fr)_14rem] xl:grid-cols-[minmax(0,1fr)_16rem]')}>
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 id="artist-name" className="text-[32px] leading-tight font-extrabold tracking-tight text-foreground sm:text-[40px]">
              {artist.nameKo}
            </h1>
            <span className="text-base font-medium text-muted-foreground">{artist.nameEn}</span>
            {artist.isFictional && (
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
                가상 데이터 · 디자인 확인용
              </span>
            )}
          </div>
          <dl className="flex flex-wrap gap-x-5 gap-y-2.5 text-sm">
            {meta.map(({ label, value }) => (
              <div key={label} className="space-y-0.5">
                <dt className="text-xs font-medium text-subtle">{label}</dt>
                <dd className="font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {artist.photo && <GroupPhoto photo={artist.photo} />}
      </div>
      <div className="flex flex-wrap items-end gap-3 border-t border-border pt-4">
        {songs.length > 1 && song ? (
          <div className="flex min-w-36 flex-1 flex-col gap-1.5 text-sm font-medium text-muted-foreground sm:max-w-56">
            <label htmlFor={songSelectId}>곡 선택</label>
            <span className="relative">
              <Disc3 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary" aria-hidden="true" />
              <select
                id={songSelectId}
                value={song.id}
                onChange={(event) => onSongChange(event.target.value)}
                className="h-11 w-full appearance-none rounded-lg border border-input bg-card pr-9 pl-10 text-base font-semibold text-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {songs.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
            </span>
          </div>
        ) : (
          <dl className="flex min-w-36 flex-1 flex-col gap-1.5 sm:max-w-56">
            <dt className="text-sm text-muted-foreground">곡</dt>
            <dd className="flex min-h-11 items-center gap-2 rounded-lg bg-muted px-3.5 font-semibold">
              {song && <Disc3 className="size-4 shrink-0 text-primary" aria-hidden="true" />}
              {song?.title ?? '등록된 곡이 없습니다.'}
            </dd>
          </dl>
        )}
        {periods.length > 1 && (
          <div className="min-w-36 flex-1 space-y-1.5 sm:max-w-56">
            <p className="text-sm font-medium text-muted-foreground" aria-hidden="true">조회 기간</p>
            <PeriodSelector key={song?.id ?? artist.id} options={periods} value={period} onChange={onPeriodChange} />
          </div>
        )}
      </div>
    </section>
  )
}
