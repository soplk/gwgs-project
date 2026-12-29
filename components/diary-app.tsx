'use client'

import { useMemo, useState } from 'react'
import { DEFAULT_ARTIST_ID } from '@/data/artists'
import {
  type CategoryFilter,
  filterByCategory,
  getActivities,
  getArtist,
  getPerformance,
  getPeriodRange,
  getPeriodSummary,
  periodOptions,
} from '@/lib/diary'
import type { PeriodId } from '@/lib/types'
import { ActivityTimeline } from '@/components/activity-timeline'
import { ArtistProfile } from '@/components/artist-profile'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { PerformancePanel } from '@/components/performance-panel'
import { PeriodSummary } from '@/components/period-summary'

export function DiaryApp() {
  const [artistId, setArtistId] = useState(DEFAULT_ARTIST_ID)
  const [period, setPeriod] = useState<PeriodId>('all')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const artist = getArtist(artistId)
  const performance = getPerformance(artistId)
  const periodLabel = periodOptions.find((p) => p.id === period)?.label ?? '전체 기간'
  const range = getPeriodRange(period, artist)

  const periodActivities = useMemo(() => getActivities(artistId, period), [artistId, period])
  const visibleActivities = useMemo(() => filterByCategory(periodActivities, category), [periodActivities, category])

  const visibleIds = (list: typeof visibleActivities) => new Set(list.map((a) => a.id))

  function handleSelectArtist(id: string) {
    setArtistId(id)
    setPeriod('all')
    setCategory('all')
    setExpandedId(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handlePeriodChange(next: PeriodId) {
    setPeriod(next)
    const nextList = filterByCategory(getActivities(artistId, next), category)
    if (expandedId && !visibleIds(nextList).has(expandedId)) setExpandedId(null)
  }

  function handleCategoryChange(next: CategoryFilter) {
    setCategory(next)
    const nextList = filterByCategory(periodActivities, next)
    if (expandedId && !visibleIds(nextList).has(expandedId)) setExpandedId(null)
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
        <ArtistProfile artist={artist} period={period} onPeriodChange={handlePeriodChange} />
        <PeriodSummary summary={getPeriodSummary(artistId, period)} periodLabel={periodLabel} />

        <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[960px]:gap-7">
          <ActivityTimeline
            activities={visibleActivities}
            allPeriodActivities={periodActivities}
            category={category}
            onCategoryChange={handleCategoryChange}
            expandedId={expandedId}
            onToggle={handleToggleActivity}
            melonObservations={performance.melon?.observations ?? null}
          />
          <PerformancePanel
            performance={performance}
            period={period}
            periodLabel={periodLabel}
            range={range}
            markers={visibleActivities}
            selectedActivityId={expandedId}
            onMarkerSelect={handleMarkerSelect}
          />
        </div>
      </main>

      <Footer artist={artist} />
    </div>
  )
}
