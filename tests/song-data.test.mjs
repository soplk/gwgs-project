import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { test } from 'node:test'

// Resolve the app's TypeScript alias when running these data tests in Node.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href, context)
    }
    return nextResolve(specifier, context)
  },
})

const { activities, activityDateLabels } = await import('../data/activities.ts')
const { melonObservationsBySong } = await import('../data/melon-observations.ts')
const {
  calculateMelonMetrics,
  getAnalysisRangeError,
  getDateAtFraction,
  getMelonSeriesSegments,
  summarizeMelonRange,
} = await import('../lib/melon.ts')
const { songs } = await import('../data/songs.ts')
const {
  getActivities,
  getArtist,
  getContextWindows,
  getPerformance,
  getPeriodOptions,
  getPeriodRange,
  getPeriodSummary,
  getSongs,
  groupActivitiesByContext,
} = await import('../lib/diary.ts')
const { filterReactionContext, getReactionContext, summarizeReactions } = await import('../lib/reactions.ts')
const { getPerspectiveEvidence } = await import('../lib/perspectives.ts')
const { getManualReview } = await import('../lib/reviews.ts')
const { aprilAnalysisRange, aprilPeriod, aprilScope, aprilStageVideo, aprilOriginals, aprilRepost, aprilSurveys } =
  await import('./fixtures/april-reactions.ts')
const { aprilListeningReview, aprilUnavailableReview } = await import('./fixtures/april-reviews.ts')

const aprilReactionQuery = {
  ...aprilScope,
  windows: getContextWindows(aprilPeriod, aprilAnalysisRange),
  observedRiseDate: aprilAnalysisRange.end,
}

test('April reactions group around the rise and count original posts and platforms once', () => {
  const withoutRepost = getReactionContext(aprilReactionQuery, { posts: aprilOriginals, surveys: aprilSurveys })
  const result = getReactionContext(aprilReactionQuery, {
    posts: [aprilRepost, ...aprilOriginals, aprilOriginals[0]],
    surveys: aprilSurveys,
  })

  assert.deepEqual(result, withoutRepost)
  assert.deepEqual(result.groups.map(({ key, items }) => [key, items.length]), [
    ['before', 1], ['during', 0], ['after', 1],
  ])
  const [communityPost] = result.groups[0].items
  assert.deepEqual(communityPost.relatedActivityIds, [aprilStageVideo.id])
  assert.equal(aprilStageVideo.articles.length, 2)
  assert.equal(communityPost.perspectives.length, 3)
  assert.equal(communityPost.timing, 'before-rise')
  assert.equal(result.groups[2].items[0].timing, 'after-rise')
  assert.deepEqual(result.totals, {
    originalCount: 2,
    platformCount: 2,
    topics: [
      { topic: '후렴', originalCount: 2, platformCount: 2 },
      { topic: '무대 영상', originalCount: 1, platformCount: 1 },
    ],
  })
})

test('independent originals on one platform still count separately under the same topic', () => {
  const [post] = aprilOriginals
  const independent = { ...post, id: 'independent', topics: ['후렴', '후렴'] }
  const totals = summarizeReactions([post, independent])
  assert.equal(totals.originalCount, 2)
  assert.equal(totals.platformCount, 1)
  assert.deepEqual(totals.topics[0], { topic: '후렴', originalCount: 2, platformCount: 1 })
})

test('undated originals, other teams and other songs stay out of date groups', () => {
  const [post] = aprilOriginals
  const result = getReactionContext(aprilReactionQuery, {
    posts: [
      { ...post, id: 'undated', publishedAt: null },
      { ...post, id: 'other-team', artistId: 'another-team' },
      { ...post, id: 'other-song', songId: 'another-song' },
      { ...post, publishedAt: aprilAnalysisRange.end },
    ],
    surveys: [],
  })

  assert.equal(result.totals.originalCount, 1)
  assert.equal(result.groups[1].items[0].timing, 'same-day-unconfirmed')
  const withoutRiseDate = getReactionContext({ ...aprilReactionQuery, observedRiseDate: null }, {
    posts: [post], surveys: [],
  })
  assert.equal(withoutRiseDate.groups[0].items[0].timing, 'unknown')
})

test('survey coverage distinguishes unreviewed dates, partially reviewed dates and reviewed zero posts', () => {
  const result = getReactionContext(aprilReactionQuery, { posts: aprilOriginals, surveys: aprilSurveys })
  assert.equal(result.groups[1].survey.status, 'surveyed')
  assert.equal(result.groups[1].items.length, 0)
  assert.equal(result.groups[1].survey.records[0].checkedAt, '2025-04-17')

  const fullMonth = getContextWindows(aprilPeriod, null)
  const partial = getReactionContext({ ...aprilReactionQuery, windows: fullMonth }, { posts: [], surveys: aprilSurveys })
  assert.equal(partial.groups[0].survey.status, 'partially-surveyed')

  const unreviewed = getReactionContext({ artistId: 'hearts2hearts', songId: 'hearts2hearts-the-chase', windows: fullMonth })
  assert.equal(unreviewed.groups[0].survey.status, 'not-surveyed')
  assert.equal(unreviewed.totals.originalCount, 0)

  const wrongSong = getReactionContext({ ...aprilReactionQuery, songId: 'other-song' }, { posts: [], surveys: aprilSurveys })
  assert.equal(wrongSong.groups[1].survey.status, 'not-surveyed')
})

test('adjacent surveys cover a range only when the same platform has no gap', () => {
  const [survey] = aprilSurveys
  const first = { ...survey, range: { start: '2025-04-12', end: '2025-04-12' } }
  const second = { ...survey, range: { start: '2025-04-13', end: '2025-04-13' } }
  const coversBoth = getReactionContext(aprilReactionQuery, { posts: [], surveys: [second, first] })
  const separatePlatforms = getReactionContext(aprilReactionQuery, {
    posts: [], surveys: [first, { ...second, platform: '다른 플랫폼' }],
  })

  assert.equal(coversBoth.groups[1].survey.status, 'surveyed')
  assert.equal(separatePlatforms.groups[1].survey.status, 'partially-surveyed')
})

test('a source filter uses only its survey records and recomputes the visible topic counts', () => {
  const [communitySurvey] = aprilSurveys
  const context = getReactionContext(aprilReactionQuery, { posts: aprilOriginals, surveys: [communitySurvey] })
  const sns = filterReactionContext(context, { source: 'sns', topic: '후렴' })
  const community = filterReactionContext(context, { source: 'community', topic: '후렴' })

  assert.deepEqual(sns.items.map(({ id }) => id), [aprilOriginals[1].id])
  assert.deepEqual(sns.totals.topics, [{ topic: '후렴', originalCount: 1, platformCount: 1 }])
  assert.equal(sns.groups[1].survey.status, 'not-surveyed')
  assert.equal(community.groups[1].survey.status, 'surveyed')
  assert.equal(community.groups[1].items.length, 0)
  assert.equal(context.totals.originalCount, 2)
})

test('perspectives use curated activity and original evidence without changing the original sample', () => {
  const likeOnly = { ...aprilOriginals[0], id: 'liked-the-chorus', summary: '후렴이 좋았다고 말했다.', listeningEvidence: undefined }
  const context = getReactionContext(aprilReactionQuery, { posts: [...aprilOriginals, aprilRepost, likeOnly], surveys: aprilSurveys })
  const groups = groupActivitiesByContext([aprilStageVideo], aprilReactionQuery.windows)
  const strategy = getPerspectiveEvidence('activity-strategy', groups, context)
  assert.deepEqual(strategy[0].activities.map(({ id }) => id), [aprilStageVideo.id])
  assert.equal(strategy[0].activities[0].articles.length, 2)

  const motivation = getPerspectiveEvidence('listening-motivation', groups, context)
  assert.deepEqual(motivation.map(({ key }) => key), ['before', 'after'])
  assert.deepEqual(motivation[0].originals.map(({ id }) => id), [aprilOriginals[0].id])
  assert.equal(motivation[0].originals[0].listeningEvidence.kind, 'stated-motive')
  assert.equal(motivation[1].originals[0].listeningEvidence.kind, 'prior-listening')
  assert.equal(motivation[1].originals[0].timing, 'after-rise')
  assert.equal(motivation.flatMap(({ activities }) => activities).length, 0)

  const competitiveness = getPerspectiveEvidence('artist-competitiveness', groups, context)
  assert.deepEqual(new Set(competitiveness.flatMap(({ originals }) => originals.map(({ id }) => id))),
    new Set([...aprilOriginals.map(({ id }) => id), likeOnly.id]))
  assert.equal(context.totals.originalCount, 3)
  assert.equal(context.totals.platformCount, 2)
})

test('the selected date and surrounding windows determine perspective evidence', () => {
  const windows = getContextWindows(aprilPeriod, { start: '2025-04-12', end: '2025-04-12' }, 1)
  const context = getReactionContext({ ...aprilReactionQuery, windows }, { posts: aprilOriginals, surveys: aprilSurveys })
  const groups = groupActivitiesByContext([aprilStageVideo], windows)
  const evidence = getPerspectiveEvidence('listening-motivation', groups, context)
  assert.deepEqual(evidence.flatMap(({ originals }) => originals.map(({ id }) => id)), [aprilOriginals[0].id])
})

const reviewScope = { ...aprilScope, range: aprilAnalysisRange, contextDays: 3, perspective: 'listening-motivation' }
const reviewObservations = calculateMelonMetrics([
  { date: '2025-04-12', rank: 52, dailyUsers: 50000 },
  { date: '2025-04-13', rank: 35, dailyUsers: 57000 },
].map((item) => ({ ...item, status: 'charted', sourceId: 'sample-melon-daily', source: '샘플 데이터', sourceUrl: null, checkedAt: null })))

function aprilReviewSources(posts = aprilOriginals) {
  return {
    activityGroups: groupActivitiesByContext([aprilStageVideo], aprilReactionQuery.windows),
    reactions: getReactionContext(aprilReactionQuery, { posts, surveys: aprilSurveys }),
    observations: reviewObservations,
  }
}

test('manual reviews require an exact song, date range, context width and perspective', () => {
  const sources = aprilReviewSources()
  const reviews = [aprilListeningReview]
  const result = getManualReview(reviewScope, sources, reviews)
  assert.equal(result.needsReview, false)
  const [observations, explanations, alternatives, followUp] = result.sections
  assert.equal(observations.sentences[0].evidence[0].item.id, aprilStageVideo.id)
  assert.deepEqual(observations.sentences[1].evidence.map(({ item }) => item.dailyUsers), [50000, 57000])
  assert.equal(explanations.sentences[0].evidence[0].item.id, aprilOriginals[0].id)
  assert.equal(alternatives.sentences[0].evidence[0].item.timing, 'after-rise')
  assert.equal(followUp.sentences[0].needsReview, false)
  assert.equal(getManualReview(null, sources, reviews), null)
  assert.equal(getManualReview({ ...reviewScope, songId: 'other-song' }, sources, reviews), null)
  assert.equal(getManualReview({ ...reviewScope, range: { ...aprilAnalysisRange, start: '2025-04-11' } }, sources, reviews), null)
  assert.equal(getManualReview({ ...reviewScope, contextDays: 1 }, sources, reviews), null)
  assert.equal(getManualReview({ ...reviewScope, perspective: 'activity-strategy' }, sources, reviews), null)
})

test('removing an original withholds the dependent sentence and keeps the other evidence', () => {
  const oldOriginal = { ...aprilOriginals[0], id: 'fixture-removed-original' }
  const reviews = [aprilUnavailableReview]
  const scope = { ...reviewScope, perspective: 'artist-competitiveness' }

  const beforeRemoval = getManualReview(scope, aprilReviewSources([...aprilOriginals, oldOriginal]), reviews)
  assert.equal(beforeRemoval.needsReview, false)
  assert.equal(beforeRemoval.sections[1].sentences[0].evidence[0].item.sourceUrl, oldOriginal.sourceUrl)

  const afterRemoval = getManualReview(scope, aprilReviewSources(), reviews)
  assert.equal(afterRemoval.needsReview, true)
  assert.deepEqual(afterRemoval.sections[1].sentences[0], { evidence: [], needsReview: true, hasUnclearTiming: false, text: null })
  assert.equal(afterRemoval.sections[3].sentences[0].text, aprilUnavailableReview.sections.followUp[0].text)
})

test('possible explanations withhold posts from inside or after the observed rise window', () => {
  const insideWindow = { ...aprilOriginals[0], publishedAt: aprilAnalysisRange.start }
  const sameDay = { ...aprilOriginals[0], publishedAt: aprilAnalysisRange.end }
  const afterWindow = { ...aprilOriginals[0], publishedAt: '2025-04-14' }
  for (const post of [insideWindow, sameDay, afterWindow]) {
    const result = getManualReview(reviewScope, aprilReviewSources([post, aprilOriginals[1]]), [aprilListeningReview])
    assert.equal(result.needsReview, true)
    assert.equal(result.sections[1].sentences[0].hasUnclearTiming, true)
    assert.equal(result.sections[1].sentences[0].text, null)
    assert.equal(result.sections[2].sentences[0].text, aprilListeningReview.sections.alternatives[0].text)
  }
})

test('The Chase is the default song and keeps its existing records', () => {
  const artistId = 'hearts2hearts'
  const [song] = getSongs(artistId)
  assert.deepEqual(getSongs(artistId).map(({ title }) => title), ['The Chase', 'STYLE'])
  assert.equal(song.title, 'The Chase')
  assert.equal(song.releaseDate, '2025-02-24')
  assert.match(getPeriodSummary(artistId, 'all'), /The Chase/)

  const chart = getPerformance(artistId).melon
  assert.equal(chart.song, song.title)
  assert.deepEqual(
    chart.observations
      .filter(({ date }) => ['2025-03-03', '2025-03-24', '2025-03-31'].includes(date))
      .map(({ date, rank, dailyUsers }) => [date, rank, dailyUsers]),
    [
      ['2025-03-03', 100, 46600],
      ['2025-03-24', 34, 89571],
      ['2025-03-31', 36, 85918],
    ],
  )

  const februaryIds = getActivities(artistId, '2025-02').map(({ id }) => id)
  assert.ok(februaryIds.includes('h2h-2025-02-24-debut'))
  assert.ok(februaryIds.includes('h2h-2025-02-24-showcase'))
  assert.ok(februaryIds.includes('h2h-2025-02-27-mcountdown'))

  const firstWin = getActivities(artistId, '2025-03').find(({ id }) => id === 'h2h-2025-03-11-first-win')
  assert.equal(firstWin.status, 'done')
  assert.equal(firstWin.date, '2025-03-11')
  assert.equal(firstWin.articles[0].publishedAt, '2025-03-12')
})

test('switching to STYLE shows its verified June activities and no The Chase chart data', () => {
  const artist = getArtist('hearts2hearts')
  const [chase, style] = getSongs(artist.id)
  const styleActivities = getActivities(artist.id, 'all', style.id)
  assert.equal(style.releaseDate, '2025-06-18')
  assert.equal(getPerformance(artist.id, style.id).melon, null)
  assert.equal(getPerformance(artist.id, chase.id).melon.song, 'The Chase')
  assert.deepEqual(getPeriodOptions(styleActivities, []).map(({ id }) => id), ['all', '2025-06'])
  assert.deepEqual(getPeriodRange('all', artist, style.id), { start: '2025-06-18', end: '2025-06-29' })

  assert.ok(styleActivities.some(({ category, date }) => category === 'release' && date === style.releaseDate))
  assert.ok(styleActivities.some(({ category, date }) => category === 'broadcast' && date === '2025-06-29'))
  assert.ok(styleActivities.every(({ songId, officialSources }) => songId === style.id && officialSources.some(({ url }) => url)))
  assert.ok(getActivities(artist.id, 'all', chase.id).every(({ songId }) => songId === chase.id))

  const [june] = groupActivitiesByContext(styleActivities, getContextWindows(style.coverage, null))
  assert.deepEqual(june.items, styleActivities)
})

test('ENHYPEN has no registered song or data from another team', () => {
  const [otherSong] = getSongs('hearts2hearts')
  assert.deepEqual(getSongs('enhypen'), [])
  assert.deepEqual(getActivities('enhypen', 'all', otherSong.id), [])
  assert.equal(getPerformance('enhypen', otherSong.id).melon, null)
  assert.equal(getPeriodSummary('enhypen', 'all', otherSong.id), null)
})

test('context windows include both endpoints and can extend past a month or year boundary', () => {
  const march = { start: '2025-03-01', end: '2025-03-31' }
  const selected = { start: '2025-03-22', end: '2025-03-24' }
  assert.deepEqual(getContextWindows(march, selected), [
    { key: 'before', range: { start: '2025-03-19', end: '2025-03-21' } },
    { key: 'during', range: selected },
    { key: 'after', range: { start: '2025-03-25', end: '2025-03-27' } },
  ])
  assert.deepEqual(getContextWindows(march, null), [{ key: 'all', range: march }])
  assert.deepEqual(getContextWindows(march, { start: '2025-03-01', end: '2025-03-31' }, 1), [
    { key: 'before', range: { start: '2025-02-28', end: '2025-02-28' } },
    { key: 'during', range: march },
    { key: 'after', range: { start: '2025-04-01', end: '2025-04-01' } },
  ])

  const january = { start: '2025-01-01', end: '2025-01-31' }
  assert.deepEqual(getContextWindows(january, { start: january.start, end: january.start }, 7)[0].range, {
    start: '2024-12-25', end: '2024-12-31',
  })
  const { observations } = getPerformance('hearts2hearts').melon
  assert.equal(summarizeMelonRange(observations, selected).change, 8291)
})

test('activity groups use event dates and keep same-day activities and multiple reports independent', () => {
  const sample = getActivities('team-a', 'all')
  const february = { start: '2025-02-01', end: '2025-02-28' }
  const selected = { start: '2025-02-17', end: '2025-02-17' }
  const [before, during, after] = groupActivitiesByContext(sample, getContextWindows(february, selected))
  assert.deepEqual(before.items, [])
  assert.deepEqual(during.items.map(({ id }) => id), ['ta-0217-showcase', 'ta-0217-album'])
  assert.deepEqual(after.items.map(({ id }) => id), ['ta-0220-firststage'])
  assert.equal(during.items.find(({ id }) => id === 'ta-0217-album').articles.length, 2)

  const march = { start: '2025-03-01', end: '2025-03-31' }
  const [beforeMarch, duringMarch] = groupActivitiesByContext(
    sample,
    getContextWindows(march, { start: '2025-03-01', end: '2025-03-04' }),
  )
  assert.deepEqual(beforeMarch.items.map(({ date }) => date), ['2025-02-26'])
  assert.deepEqual(duringMarch.items.map(({ date }) => date), ['2025-03-04'])
  const [allMarch] = groupActivitiesByContext(sample.toReversed(), getContextWindows(march, null))
  assert.deepEqual(allMarch.items.map(({ date }) => date), ['2025-03-29', '2025-03-22', '2025-03-15', '2025-03-11', '2025-03-04'])
})

test('The Chase release and Music Wave announcement retain their dates and link to the official source', () => {
  const chaseActivities = getActivities('hearts2hearts', 'all')
  const announcement = chaseActivities.find(({ id }) => id === 'h2h-2025-03-06-musicwave')
  const release = chaseActivities.find(({ id }) => id === 'h2h-2025-02-24-debut')
  assert.equal(announcement.category, 'fan')
  assert.equal(announcement.status, 'announced')
  assert.equal(activityDateLabels[announcement.status], '예정일')
  assert.equal(announcement.date, '2025-03-06')
  assert.equal(release.status, 'done')
  assert.equal(activityDateLabels[release.status], '실제 활동일')
  assert.equal(release.date, '2025-02-24')
  assert.equal(activityDateLabels.cancelled, '예정일')
  for (const activity of [announcement, release]) {
    assert.equal(activity.officialSources[0].publishedAt, '2025-02-24')
    assert.equal(activity.officialSources[0].url, 'https://www.melon.com/musicstory/inform.htm?mstorySeq=15867')
    assert.deepEqual(activity.articles, [])
  }
})

test('month options come from activity and observation dates', () => {
  const activity = { date: '2026-01-08' }
  const observations = [{ date: '2025-10-01' }, { date: '2025-10-05' }, { date: '2026-01-03' }]
  assert.deepEqual(getPeriodOptions([activity], observations), [
    { id: 'all', label: '전체 기간' },
    { id: '2026-01', label: '2026년 1월' },
    { id: '2025-10', label: '2025년 10월' },
  ])
  assert.deepEqual(getPeriodOptions([], []), [{ id: 'all', label: '전체 기간' }])
})

test('The Chase observations match the PRD and include one dated source per observation', () => {
  const { observations } = getPerformance('hearts2hearts').melon
  assert.equal(observations.length, 10)
  assert.equal(new Set(observations.map(({ date }) => date)).size, 10)
  for (const { date, sourceUrl, checkedAt } of observations) {
    assert.equal(sourceUrl, `https://www.xn--o39an51b2re.com/chart/melon/daily/${date.replaceAll('-', '')}`)
    assert.match(checkedAt, /^\d{4}-\d{2}-\d{2}$/)
  }

  const sequence = observations.filter(({ date }) => date >= '2025-03-17' && date <= '2025-03-24')
  assert.deepEqual(
    sequence.map(({ rank, dailyUsers, dailyChange, dailyChangeRate, sevenDayAverage }) => [
      rank,
      dailyUsers,
      dailyChange,
      dailyChangeRate === null ? null : Number(dailyChangeRate.toFixed(2)),
      sevenDayAverage === null ? null : Math.round(sevenDayAverage),
    ]),
    [
      [38, 83869, null, null, null],
      [38, 84639, 770, 0.92, null],
      [38, 87302, 2663, 3.15, null],
      [38, 88342, 1040, 1.19, null],
      [40, 87950, -392, -0.44, null],
      [42, 81280, -6670, -7.58, null],
      [34, 85987, 4707, 5.79, 85624],
      [34, 89571, 3584, 4.17, 86439],
    ],
  )
  const range = sequence.filter(({ date }) => date >= '2025-03-22')
  assert.equal(range.length, 3)
  assert.equal(range.at(-1).dailyUsers - range[0].dailyUsers, 8291)
})

function observation(date, dailyUsers, sourceId = 'test-melon-daily') {
  return {
    date,
    status: 'charted',
    rank: 90,
    dailyUsers,
    sourceId,
    source: '검수 자료',
    sourceUrl: null,
    checkedAt: null,
  }
}

test('analysis dates stay inside the viewing period and snap across month boundaries', () => {
  const limits = { start: '2024-02-27', end: '2024-03-02' }
  assert.equal(getAnalysisRangeError(limits, limits), null)
  assert.equal(getAnalysisRangeError({ start: '2024-02-29', end: '2024-02-29' }, limits), null)
  assert.match(getAnalysisRangeError({ start: '', end: limits.end }, limits), /모두 입력/)
  assert.match(getAnalysisRangeError({ start: '2024-02-30', end: limits.end }, limits), /유효한 날짜/)
  assert.match(getAnalysisRangeError({ start: limits.end, end: limits.start }, limits), /앞서야/)
  assert.match(getAnalysisRangeError({ start: limits.start, end: '2024-03-03' }, limits), /조회 기간 안/)
  assert.equal(getDateAtFraction(limits, -0.2), limits.start)
  assert.equal(getDateAtFraction(limits, 0.49), '2024-02-29')
  assert.equal(getDateAtFraction(limits, 1.2), limits.end)
})

test('range summary counts both endpoints and does not substitute for a missing endpoint', () => {
  const { observations } = getPerformance('hearts2hearts').melon
  const sample = summarizeMelonRange(observations, { start: '2025-03-22', end: '2025-03-24' })
  assert.deepEqual(
    [sample.startUsers, sample.endUsers, sample.change, sample.observedDays, sample.totalDays],
    [81280, 89571, 8291, 3, 3],
  )
  const missing = summarizeMelonRange(observations, { start: '2025-03-22', end: '2025-03-25' })
  assert.deepEqual([missing.startUsers, missing.endUsers, missing.change, missing.observedDays, missing.totalDays], [81280, null, null, 3, 4])
})

test('a single day uses the exact previous day and counts confirmed zero', () => {
  const observations = calculateMelonMetrics([
    observation('2025-02-28', 0),
    observation('2025-03-01', 10),
    observation('2025-03-03', 0),
  ])
  const march1 = summarizeMelonRange(observations, { start: '2025-03-01', end: '2025-03-01' })
  assert.deepEqual(
    [march1.singleDay, march1.previousUsers, march1.endUsers, march1.change, march1.changeRate],
    [true, 0, 10, 10, null],
  )
  const march3 = summarizeMelonRange(observations, { start: '2025-03-03', end: '2025-03-03' })
  assert.deepEqual(
    [march3.singleDay, march3.previousUsers, march3.endUsers, march3.change, march3.observedDays],
    [true, null, 0, null, 1],
  )
})

test('chart segments preserve isolated values and break at missing dates or counts', () => {
  const rows = calculateMelonMetrics([
    observation('2025-03-01', 0),
    observation('2025-03-02', 10),
    observation('2025-03-04', 25),
    observation('2025-03-05', null),
    observation('2025-03-06', 30),
  ])

  assert.deepEqual(getMelonSeriesSegments(rows, 'dailyUsers').map((segment) => segment.map(({ value }) => value)), [
    [0, 10], [25], [30],
  ])
  assert.deepEqual(getMelonSeriesSegments(rows, 'rank').map((segment) => segment.map(({ date }) => date)), [
    ['2025-03-01', '2025-03-02'],
    ['2025-03-04', '2025-03-05', '2025-03-06'],
  ])
  assert.deepEqual(getMelonSeriesSegments(rows, 'sevenDayAverage'), [])
})

test('calendar lookback crosses a month boundary and counts confirmed zero listeners', () => {
  const input = [
    observation('2025-02-23', 1),
    observation('2025-02-24', 2),
    observation('2025-02-25', 3),
    observation('2025-02-26', 4),
    observation('2025-02-27', 5),
    observation('2025-02-28', 0),
    observation('2025-03-01', 10),
  ]
  const [march] = calculateMelonMetrics(input).filter(({ date }) => date.startsWith('2025-03'))
  assert.equal(march.dailyChange, 10)
  assert.equal(march.dailyChangeRate, null)
  assert.equal(march.sevenDayAverage, 25 / 7)

  const withGap = calculateMelonMetrics(input.filter(({ date }) => date !== '2025-02-27'))
  assert.equal(withGap.find(({ date }) => date === '2025-02-28').dailyChange, null)
  assert.equal(withGap.at(-1).sevenDayAverage, null)
})

test('unavailable values, duplicate dates and data from a different source are handled independently', () => {
  const rows = calculateMelonMetrics([
    { ...observation('2025-03-02', null), status: 'outside-chart', rank: null },
    { ...observation('2025-03-03', null), status: 'unverified', rank: null },
    observation('2025-03-04', 6),
    observation('2025-03-04', 900),
    observation('2025-03-05', null),
    observation('2025-03-06', 10),
    observation('2025-03-03', 30, 'other-source'),
    observation('2025-03-04', 60, 'other-source'),
  ])
  const currentSource = rows.filter(({ sourceId }) => sourceId === 'test-melon-daily')
  assert.deepEqual(
    currentSource.map(({ status, dailyUsers, dailyChange, dailyChangeRate, sevenDayAverage }) =>
      [status, dailyUsers, dailyChange, dailyChangeRate, sevenDayAverage]),
    [
      ['outside-chart', null, null, null, null],
      ['unverified', null, null, null, null],
      ['charted', 6, null, null, null],
      ['charted', null, null, null, null],
      ['charted', 10, null, null, null],
    ],
  )
  assert.equal(rows.find(({ sourceId, date }) => sourceId === 'other-source' && date === '2025-03-04').dailyChange, 30)
})

test('switching songs retains team activities and selects only the new song records', (context) => {
  const artist = { id: 'two-song-test', coverage: { start: '2025-03-01', end: '2025-03-31' } }
  const first = {
    id: 'test-first-song',
    artistId: artist.id,
    title: '검수곡 1',
    releaseDate: '2025-03-01',
    coverage: { start: '2025-03-01', end: '2025-03-20' },
    checkedAt: null,
    periodSummaries: { all: '첫 곡 기본 요약' },
  }
  const second = {
    ...first,
    id: 'test-second-song',
    title: '검수곡 2',
    releaseDate: '2025-03-10',
    coverage: { start: '2025-03-10', end: '2025-03-25' },
    periodSummaries: { all: '두 번째 곡 기본 요약' },
  }
  const commonActivity = {
    id: 'test-common-activity',
    artistId: artist.id,
    songId: null,
    date: '2025-03-15',
    category: 'content',
    status: 'done',
    title: '팀 공통 활동',
    summary: '두 곡에 공통으로 표시하는 활동',
    detail: '곡 연결이 없는 검수용 활동',
    articles: [],
  }
  const firstActivity = {
    ...commonActivity,
    id: 'test-first-activity',
    songId: first.id,
    date: '2025-03-01',
    title: '첫 곡 전용 활동',
  }
  const secondActivity = {
    ...commonActivity,
    id: 'test-second-activity',
    songId: second.id,
    date: '2025-03-20',
    title: '두 번째 곡 전용 활동',
  }

  const initialSongs = songs.length
  const initialActivities = activities.length
  context.after(() => {
    songs.length = initialSongs
    activities.length = initialActivities
    delete melonObservationsBySong[first.id]
  })
  songs.push(first, second)
  activities.push(commonActivity, firstActivity, secondActivity)
  melonObservationsBySong[first.id] = [observation('2025-03-01', 1200)]

  assert.deepEqual(getSongs(artist.id), [first, second])
  assert.deepEqual(getActivities(artist.id, '2025-03', first.id), [commonActivity, firstActivity])
  assert.deepEqual(getActivities(artist.id, '2025-03', second.id), [secondActivity, commonActivity])
  assert.deepEqual(getActivities(artist.id, '2025-03', null), [commonActivity])
  assert.deepEqual(getActivities(artist.id, '2025-02', second.id), [])
  assert.equal(getPerformance(artist.id, first.id).melon.observations[0].dailyUsers, 1200)
  assert.equal(getPerformance(artist.id, second.id).melon, null)
  assert.equal(getPeriodSummary(artist.id, 'all', second.id), second.periodSummaries.all)
  assert.deepEqual(getPeriodRange('all', artist, second.id), second.coverage)
})
