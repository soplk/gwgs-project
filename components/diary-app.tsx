'use client'

import { useState } from 'react'
import { DEFAULT_ARTIST_ID } from '@/data/artists'
import {
  type CategoryFilter,
  filterByCategory,
  getActivities,
  getArtist,
  getPeriodOptions,
  getPerformance,
  getPeriodRange,
  getPeriodSummary,
  getSongs,
  isInPeriod,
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

  const periodActivities = allActivities.filter(({ date }) => isInPeriod(date, period))
  const visibleActivities = filterByCategory(periodActivities, category)

  function resetSelection() {
    setPeriod('all')
    setCategory('all')
    setExpandedId(null)
    setAnalysisRange(null)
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
    if (!visibleActivities.some(({ id, date }) => id === expandedId && isInPeriod(date, next))) {
      setExpandedId(null)
    }
  }

  function handleCategoryChange(next: CategoryFilter) {
    setCategory(next)
    const nextList = filterByCategory(periodActivities, next)
    if (!nextList.some(({ id }) => id === expandedId)) setExpandedId(null)
  }

  function handleToggleActivity(id: string) {
    setExpandedId((current) => (current === id ? null : id))
  }

  function handleMarkerSelect(id: string) {
    setExpandedId(id)
    requestAnimationFrame(() => {
      document.getElementById(`activity-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
              onAnalysisRangeChange={setAnalysisRange}
              observationDate={observationDate}
              onObservationChange={setObservationDate}
              markers={visibleActivities}
              selectedActivityId={expandedId}
              onMarkerSelect={handleMarkerSelect}
            />
          </>
        )}

        {(song || allActivities.length > 0) && (
          <ActivityTimeline
            activities={visibleActivities}
            allPeriodActivities={periodActivities}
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
