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
          <h2 className="text-xs font-semibold tracking-wider text-subtle">DATA SOURCE</h2>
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
          <h2 className="text-xs font-semibold tracking-wider text-subtle">COVERAGE</h2>
          <p className="mt-2 text-sm text-foreground tabular-nums">
            {coverage
              ? `${formatDate(coverage.start)} – ${formatDate(coverage.end)}`
              : '수록된 자료 없음'}
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold tracking-wider text-subtle">NOTICE</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            샘플 자료로 구성된 화면이며 자동으로 업데이트되지 않아요. 모든 수치는 표기된 기준일 시점의 값입니다.
          </p>
        </div>
      </div>
    </footer>
  )
}
