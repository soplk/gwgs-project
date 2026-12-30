import { dataSources } from '@/data/performances'
import { formatDate } from '@/lib/diary'
import type { Artist, Song } from '@/lib/types'

export function Footer({ artist, song }: { artist: Artist; song: Song | null }) {
  const sources = dataSources[artist.id] ?? []
  const coverage = song?.coverage ?? artist.coverage

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-[1248px] gap-6 px-4 py-8 sm:px-5 md:grid-cols-3 lg:px-6">
        <div>
          <h2 className="text-sm font-bold text-foreground">자료 출처</h2>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {sources.map((source) => (
              <li key={source.label}>
                <span className="font-medium text-foreground">{source.label}</span>
                <span className="ml-2 text-muted-foreground">{source.description}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-foreground">수록 기간</h2>
          <p className="mt-2 text-sm text-foreground tabular-nums">
            {coverage
              ? `${formatDate(coverage.start)} – ${formatDate(coverage.end)}`
              : '수록된 자료 없음'}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-foreground">자료 이용 안내</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {artist.isFictional
              ? '가상 팀의 활동과 수치는 검수용 예시입니다.'
              : '자료는 수동으로 등록합니다. 수치의 기준일과 원문은 상세에서 확인할 수 있어요.'}
          </p>
        </div>
      </div>
    </footer>
  )
}
