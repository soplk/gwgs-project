'use client'

import { Check, Search, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { searchArtists } from '@/lib/diary'
import { cn } from '@/lib/utils'

interface ArtistSearchProps {
  currentArtistId: string
  onSelect: (id: string) => void
}

export function ArtistSearch({ currentArtistId, onSelect }: ArtistSearchProps) {
  const id = useId()
  const listId = `${id}-list`
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const results = searchArtists(query)

  function select(artistId: string) {
    onSelect(artistId)
    setQuery('')
    setActiveIndex(0)
    setOpen(false)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((i) => open && results.length > 0 ? Math.min(i + 1, results.length - 1) : 0)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter') {
      if (event.nativeEvent.isComposing || event.keyCode === 229) return
      const target = results[activeIndex]
      if (open && target) {
        event.preventDefault()
        select(target.id)
      }
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative w-full md:max-w-md">
      <label htmlFor={`${id}-input`} className="sr-only">
        아티스트 검색
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={`${id}-input`}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && results[activeIndex] ? `${id}-opt-${results[activeIndex].id}` : undefined}
        autoComplete="off"
        placeholder="아티스트를 검색하세요"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActiveIndex(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className="h-11 w-full rounded-lg border border-border bg-muted pr-9 pl-9 text-[15px] text-foreground transition-colors duration-200 placeholder:text-subtle hover:border-subtle/40 focus:border-primary focus:bg-card focus:outline-none focus:ring-3 focus:ring-primary/15 md:h-10"
      />
      {query && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery('')
            setActiveIndex(0)
            inputRef.current?.focus()
          }}
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-subtle hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-lg border border-border bg-popover shadow-[0_8px_24px_-12px_rgba(25,35,59,0.18)]">
          {results.length > 0 ? (
            <>
              <p className="px-3 pt-2.5 pb-1 text-xs text-subtle">
                {query ? `검색 결과 ${results.length}건` : '등록된 아티스트'}
              </p>
              <ul id={listId} role="listbox" aria-label="아티스트 검색 결과" className="pb-1.5">
                {results.map((artist, index) => {
                  const isCurrent = artist.id === currentArtistId
                  return (
                    <li
                      key={artist.id}
                      id={`${id}-opt-${artist.id}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => select(artist.id)}
                      className={cn(
                        'mx-1.5 flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 transition-colors duration-150',
                        index === activeIndex && 'bg-muted',
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-accent-foreground">
                        {artist.nameKo.slice(0, 1)}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex items-center gap-1.5 text-[15px] font-medium text-foreground">
                          {artist.nameKo}
                          {artist.isFictional && (
                            <span className="rounded border border-border px-1 text-[11px] font-normal text-subtle">
                              개발용
                            </span>
                          )}
                        </span>
                        <span className="text-[13px] text-muted-foreground">{artist.nameEn}</span>
                      </span>
                      {isCurrent && <Check className="size-4 text-primary" aria-label="현재 보고 있는 아티스트" />}
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            <div id={listId} role="listbox" aria-label="아티스트 검색 결과" className="px-4 py-6 text-center">
              <p className="text-sm text-muted-foreground">등록된 아티스트가 없어요.</p>
              <p className="mt-1 text-xs text-subtle">한글 또는 영문 이름으로 검색해보세요.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
