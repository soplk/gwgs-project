import { NotebookText } from 'lucide-react'
import { ArtistSearch } from '@/components/artist-search'

interface HeaderProps {
  currentArtistId: string
  onSelectArtist: (id: string) => void
}

export function Header({ currentArtistId, onSelectArtist }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex h-16 w-full max-w-[1248px] items-center gap-4 px-4 sm:px-5 lg:px-6">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <NotebookText className="size-4" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">활동 다이어리</span>
        </a>

        <div className="hidden flex-1 justify-center md:flex">
          <ArtistSearch currentArtistId={currentArtistId} onSelect={onSelectArtist} />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-3 md:ml-0">
          <span className="rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-foreground">
            샘플 자료
          </span>
          <span className="hidden text-[13px] text-subtle lg:inline">자동 업데이트 없음</span>
        </div>
      </div>

      <div className="border-t border-border px-4 py-2.5 sm:px-5 md:hidden">
        <ArtistSearch currentArtistId={currentArtistId} onSelect={onSelectArtist} />
      </div>
    </header>
  )
}
