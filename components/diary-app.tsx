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
import { summarizeMelonRange } from '@/lib/melon'
import { defaultPerspective } from '@/lib/perspectives'
import { defaultReactionFilter, filterReactionContext, getReactionContext, type ReactionFilter } from '@/lib/reactions'
import { ActivityTimeline } from '@/components/activity-timeline'
import { ArtistProfile } from '@/components/artist-profile'
import { EvidenceControls } from '@/components/evidence-controls'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { PerformancePanel } from '@/components/performance-panel'
import { PeriodSummary } from '@/components/period-summary'
import { PerspectivePanel } from '@/components/perspective-panel'
import { ReactionPanel } from '@/components/reaction-panel'

export function DiaryApp() {
  const [artistId, setArtistId] = useState(DEFAULT_ARTIST_ID)
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null)
  const [period, setPeriod] = useState<PeriodId>('all')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [analysisRange, setAnalysisRange] = useState<DateRange | null>(null)
  const [contextDays, setContextDays] = useState<ContextDays>(DEFAULT_CONTEXT_DAYS)
  const [observationDate, setObservationDate] = useState<ISODate | null>(null)
  const [reactionFilter, setReactionFilter] = useState(defaultReactionFilter)
  const [expandedReactionId, setExpandedReactionId] = useState<string | null>(null)
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null)
  const [perspective, setPerspective] = useState(defaultPerspective)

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
  const reactions = songId ? reactionsFor(songId, windows, analysisRange) : null
  const visibleReactions = reactions ? filterReactionContext(reactions, reactionFilter) : null
  const canResetFilters = category !== 'all' || reactionFilter.source !== 'all' || reactionFilter.topic !== null

  function reactionsFor(id: string, nextWindows: readonly ContextWindow[], selection: DateRange | null) {
    const change = selection && melon ? summarizeMelonRange(melon.observations, selection).change : null
    const observedRiseDate = selection && change !== null && change > 0 ? selection.end : null
    return getReactionContext({ artistId, songId: id, windows: nextWindows, observedRiseDate })
  }

  function closeHiddenReaction(nextWindows: readonly ContextWindow[], selection: DateRange | null, filter = reactionFilter) {
    if (!songId || (!expandedReactionId && expandedTopic === null)) return
    const next = filterReactionContext(reactionsFor(songId, nextWindows, selection), filter)
    if (!next.items.some(({ id }) => id === expandedReactionId)) setExpandedReactionId(null)
    if (!next.totals.topics.some(({ topic }) => topic === expandedTopic)) setExpandedTopic(null)
  }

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
    setReactionFilter(defaultReactionFilter)
    setExpandedReactionId(null)
    setExpandedTopic(null)
    setPerspective(defaultPerspective)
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
    const nextWindows = getContextWindows(nextRange, null)
    closeHiddenActivity(nextWindows)
    closeHiddenReaction(nextWindows, null)
  }

  function handleAnalysisRangeChange(next: DateRange | null) {
    setAnalysisRange(next)
    const nextWindows = getContextWindows(range, next, contextDays)
    closeHiddenActivity(nextWindows)
    closeHiddenReaction(nextWindows, next)
  }

  function handleContextChange(next: ContextDays) {
    setContextDays(next)
    const nextWindows = getContextWindows(range, analysisRange, next)
    closeHiddenActivity(nextWindows)
    closeHiddenReaction(nextWindows, analysisRange)
  }

  function handleCategoryChange(next: CategoryFilter) {
    setCategory(next)
    closeHiddenActivity(windows, next)
  }

  function handleReactionFilterChange(next: ReactionFilter) {
    setReactionFilter(next)
    closeHiddenReaction(windows, analysisRange, next)
  }

  function resetFilters() {
    if (!canResetFilters) return
    handleCategoryChange('all')
    handleReactionFilterChange(defaultReactionFilter)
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
      <Header currentArtistId={artistId} showNavigation={Boolean(song)} onSelectArtist={handleSelectArtist} />

      <main className="mx-auto flex w-full max-w-[1248px] flex-1 flex-col gap-5 px-4 pt-5 pb-14 sm:px-5 lg:gap-6 lg:px-6 lg:pt-8">
        <div className={song ? 'grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]' : undefined}>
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
            <PeriodSummary
              artistName={artist.nameKo}
              songTitle={song.title}
              summary={getPeriodSummary(artistId, period, songId)}
              periodLabel={periodLabel}
            />
          )}
        </div>

        {song && (
          <PerformancePanel
            songId={song.id}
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
        )}

        {(song || allActivities.length > 0) && (
          <div id="evidence" className="scroll-mt-32 space-y-3 lg:scroll-mt-20">
            <EvidenceControls contextDays={contextDays} onContextChange={analysisRange ? handleContextChange : null} canReset={canResetFilters} onReset={resetFilters} />
            <div className={visibleReactions ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : undefined}>
              <ActivityTimeline
                groups={visibleGroups}
                contextActivities={contextActivities}
                category={category}
                onCategoryChange={handleCategoryChange}
                expandedId={expandedId}
                onToggle={handleToggleActivity}
                melonObservations={melon?.observations ?? null}
              />
              {reactions && visibleReactions && (
                <ReactionPanel
                  reaction={visibleReactions}
                  topics={reactions.totals.topics.map(({ topic }) => topic)}
                  filter={reactionFilter}
                  onFilterChange={handleReactionFilterChange}
                  expandedId={expandedReactionId}
                  expandedTopic={expandedTopic}
                  onPostChange={setExpandedReactionId}
                  onTopicChange={setExpandedTopic}
                  activities={allActivities}
                  visibleActivityIds={visibleActivityIds}
                  onOpenActivity={handleMarkerSelect}
                />
              )}
            </div>
          </div>
        )}
        {songId && reactions && (
          <PerspectivePanel
            key={songId}
            songId={songId}
            perspective={perspective}
            onChange={setPerspective}
            analysisRange={analysisRange}
            contextDays={contextDays}
            periodRange={range}
            activityGroups={groups}
            reactions={reactions}
            melonObservations={melon?.observations ?? null}
          />
        )}
      </main>

      <Footer artist={artist} song={song} />
    </div>
  )
}
