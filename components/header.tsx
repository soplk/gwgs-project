import { NotebookText } from 'lucide-react'
import Link from 'next/link'
import { ArtistSearch } from '@/components/artist-search'

interface HeaderProps {
  currentArtistId: string
  showNavigation: boolean
  onSelectArtist: (id: string) => void
}

const sections = [
  { href: '#performance', label: '음원 성과' },
  { href: '#evidence', label: '활동과 반응' },
  { href: '#perspectives', label: '관점별 근거' },
]

export function Header({ currentArtistId, showNavigation, onSelectArtist }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex min-h-16 w-full max-w-[1248px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 sm:px-5 md:flex-nowrap md:py-0 lg:gap-x-10 lg:px-6">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-md text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <NotebookText className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">활동 다이어리</span>
        </a>

        {showNavigation && (
          <nav aria-label="화면 바로가기" className="hidden items-center gap-1 lg:flex">
            {sections.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {label}
              </a>
            ))}
          </nav>
        )}

        <Link
          href="/guestbook"
          className="rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          방명록
        </Link>

        <div className="ml-auto w-full md:max-w-80">
          <ArtistSearch currentArtistId={currentArtistId} onSelect={onSelectArtist} />
        </div>
      </div>
    </header>
  )
}
