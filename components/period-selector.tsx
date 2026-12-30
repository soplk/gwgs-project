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
          'flex h-11 w-full items-center gap-2 rounded-lg border bg-card px-3.5 text-[15px] font-semibold text-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          open ? 'border-primary' : 'border-input',
        )}
      >
        <CalendarRange className="size-4 shrink-0 text-primary" aria-hidden="true" />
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
          className="absolute top-full right-0 z-30 mt-2 w-full min-w-36 rounded-xl border border-input bg-popover p-1 shadow-sm focus:outline-none motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150"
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
