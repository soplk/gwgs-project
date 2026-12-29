'use client'

import { useState } from 'react'
import { DEFAULT_ARTIST_ID } from '@/data/artists'
import {
  type CategoryFilter,
  type ContextDays,
  type ContextWindow,
  DEFAULT_CONTEXT_DAYS,
  filterByCategory,
  getActivities,
  getArtist,
  getContextWindows,
  getPeriodOptions,
  getPerformance,
  getPeriodRange,
  getPeriodSummary,
  getSongs,
  groupActivitiesByContext,
} from '@/lib/diary'
import type { DateRange, ISODate, PeriodId } from '@/lib/types'
import { ActivityTimeline } from '@/components/activity-timeline'
import { ArtistProfile } from '@/components/artist-profile'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { PerformancePanel } from '@/components/performance-panel'
import { PeriodSummary } from '@/components/period-summary'

export function DiaryApp() {
  const [artistId, setArtistId] = useState(DEFAULT_ARTIST_ID)
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null)
  const [period, setPeriod] = useState<PeriodId>('all')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [analysisRange, setAnalysisRange] = useState<DateRange | null>(null)
  const [contextDays, setContextDays] = useState<ContextDays>(DEFAULT_CONTEXT_DAYS)
  const [observationDate, setObservationDate] = useState<ISODate | null>(null)

  const artist = getArtist(artistId)
  const songs = getSongs(artistId)
  const song = songs.find(({ id }) => id === selectedSongId) ?? songs[0] ?? null
  const songId = song?.id ?? null
  const { melon } = getPerformance(artistId, songId)
  const allActivities = getActivities(artistId, 'all', songId)
  const periods = getPeriodOptions(allActivities, melon?.observations ?? [])
  const periodLabel = periods.find((option) => option.id === period)?.label ?? periods[0].label
  const range = getPeriodRange(period, artist, songId)

  const windows = getContextWindows(range, analysisRange, contextDays)
  const groups = groupActivitiesByContext(allActivities, windows)
  const visibleGroups = groups.map((group) => ({
    ...group,
    total: group.items.length,
    items: filterByCategory(group.items, category),
  }))
  const visibleActivityIds = new Set(visibleGroups.flatMap(({ items }) => items.map(({ id }) => id)))
  const contextActivities = groups.flatMap(({ items }) => items)

  function closeHiddenActivity(nextWindows: readonly ContextWindow[], nextCategory = category) {
    if (!expandedId) return
    const activity = allActivities.find(({ id }) => id === expandedId)
    if (!activity
      || (nextCategory !== 'all' && activity.category !== nextCategory)
      || !nextWindows.some(({ range }) => activity.date >= range.start && activity.date <= range.end)) {
      setExpandedId(null)
    }
  }

  function resetSelection() {
    setPeriod('all')
    setCategory('all')
    setExpandedId(null)
    setAnalysisRange(null)
    setContextDays(DEFAULT_CONTEXT_DAYS)
    setObservationDate(null)
  }

  function handleSelectArtist(id: string) {
    if (id === artistId) return
    setArtistId(id)
    setSelectedSongId(null)
    resetSelection()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSongChange(id: string) {
    setSelectedSongId(id)
    resetSelection()
  }

  function handlePeriodChange(next: PeriodId) {
    if (next === period) return
    setPeriod(next)
    setAnalysisRange(null)
    const nextRange = getPeriodRange(next, artist, songId)
    if (observationDate && (observationDate < nextRange.start || observationDate > nextRange.end)) {
      setObservationDate(null)
    }
    closeHiddenActivity(getContextWindows(nextRange, null))
  }

  function handleAnalysisRangeChange(next: DateRange | null) {
    setAnalysisRange(next)
    closeHiddenActivity(getContextWindows(range, next, contextDays))
  }

  function handleContextChange(next: ContextDays) {
    setContextDays(next)
    closeHiddenActivity(getContextWindows(range, analysisRange, next))
  }

  function handleCategoryChange(next: CategoryFilter) {
    setCategory(next)
    closeHiddenActivity(windows, next)
  }

  function handleToggleActivity(id: string) {
    setExpandedId((current) => (current === id ? null : id))
  }

  function handleMarkerSelect(id: string) {
    if (!visibleActivityIds.has(id)) return
    setExpandedId(id)
    requestAnimationFrame(() => {
      document.getElementById(`activity-toggle-${id}`)?.focus({ preventScroll: true })
      document.getElementById(`activity-${id}`)?.scrollIntoView({ block: 'start' })
    })
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header currentArtistId={artistId} onSelectArtist={handleSelectArtist} />

      <main className="mx-auto flex w-full max-w-[1248px] flex-1 flex-col gap-6 px-4 pt-6 pb-12 sm:px-5 lg:px-6 lg:pt-8">
        <ArtistProfile
          artist={artist}
          songs={songs}
          song={song}
          onSongChange={handleSongChange}
          period={period}
          periods={periods}
          onPeriodChange={handlePeriodChange}
        />

        {song && (
          <>
            <PeriodSummary
              artistName={artist.nameKo}
              songTitle={song.title}
              summary={getPeriodSummary(artistId, period, songId)}
              periodLabel={periodLabel}
            />
            <PerformancePanel
              key={songId}
              melon={melon}
              songTitle={song.title}
              periodLabel={periodLabel}
              range={range}
              analysisRange={analysisRange}
              onAnalysisRangeChange={handleAnalysisRangeChange}
              observationDate={observationDate}
              onObservationChange={setObservationDate}
              markers={allActivities}
              activityCategory={category}
              visibleActivityIds={visibleActivityIds}
              selectedActivityId={expandedId}
              onMarkerSelect={handleMarkerSelect}
            />
          </>
        )}

        {(song || allActivities.length > 0) && (
          <ActivityTimeline
            groups={visibleGroups}
            contextActivities={contextActivities}
            contextDays={contextDays}
            onContextChange={handleContextChange}
            category={category}
            onCategoryChange={handleCategoryChange}
            expandedId={expandedId}
            onToggle={handleToggleActivity}
            melonObservations={melon?.observations ?? null}
          />
        )}
      </main>

      <Footer artist={artist} song={song} />
    </div>
  )
}
