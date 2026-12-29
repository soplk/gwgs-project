'use client'

import { CalendarRange, Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { PeriodId, PeriodOption } from '@/lib/types'
import { cn } from '@/lib/utils'

interface PeriodSelectorProps {
  options: PeriodOption[]
  value: PeriodId
  onChange: (value: PeriodId) => void
}

export function PeriodSelector({ options, value, onChange }: PeriodSelectorProps) {
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const selectedIndex = options.findIndex((p) => p.id === value)
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const current = options[selectedIndex]

  useEffect(() => {
    if (!open) return
    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointer)
    listRef.current?.focus()
    return () => document.removeEventListener('pointerdown', handlePointer)
  }, [open])

  function choose(index: number) {
    onChange(options[index].id)
    setOpen(false)
    buttonRef.current?.focus()
  }

  function handleListKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((i) => (i + 1) % options.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((i) => (i - 1 + options.length) % options.length)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(activeIndex)
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault()
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`조회 기간: ${current.label}`}
        onClick={() => {
          setActiveIndex(selectedIndex)
          setOpen((o) => !o)
        }}
        className={cn(
          'flex h-11 min-w-40 items-center gap-2 rounded-lg border bg-card px-3.5 text-[15px] font-medium text-foreground transition-colors duration-200 hover:border-subtle/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-10',
          open ? 'border-primary' : 'border-border',
        )}
      >
        <CalendarRange className="size-4 text-subtle" aria-hidden="true" />
        <span className="flex-1 text-left">{current.label}</span>
        <ChevronDown
          className={cn('size-4 text-subtle transition-transform duration-200', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label="조회 기간"
          aria-activedescendant={`${id}-${options[activeIndex].id}`}
          onKeyDown={handleListKeyDown}
          className="absolute top-full z-30 mt-1.5 w-full min-w-44 rounded-lg border border-border bg-popover p-1 shadow-[0_8px_24px_-12px_rgba(25,35,59,0.18)] focus:outline-none sm:right-0 animate-in fade-in-0 zoom-in-95 duration-150"
        >
          {options.map((option, index) => (
            <li
              key={option.id}
              id={`${id}-${option.id}`}
              role="option"
              aria-selected={option.id === value}
              onClick={() => choose(index)}
              onMouseEnter={() => setActiveIndex(index)}
              className={cn(
                'flex min-h-10 cursor-pointer items-center justify-between rounded-md px-2.5 text-[15px] transition-colors duration-150',
                index === activeIndex && 'bg-muted',
                option.id === value ? 'font-semibold text-primary' : 'text-foreground',
              )}
            >
              {option.label}
              {option.id === value && <Check className="size-4" aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
