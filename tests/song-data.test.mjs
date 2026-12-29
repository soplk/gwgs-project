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
  getContextWindows,
  getPerformance,
  getPeriodOptions,
  getPeriodRange,
  getPeriodSummary,
  getSongs,
  groupActivitiesByContext,
} = await import('../lib/diary.ts')

test('The Chase is the default song and keeps its existing records', () => {
  const artistId = 'hearts2hearts'
  const [song] = getSongs(artistId)
  assert.equal(getSongs(artistId).length, 1)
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

  assert.deepEqual(
    getActivities(artistId, 'all', song.id).map(({ id, songId }) => [id, songId]),
    [['h2h-2025-03-06-musicwave', null], ['h2h-2025-02-24-debut', song.id]],
  )
  assert.deepEqual(getActivities(artistId, '2025-02').map(({ id }) => id), ['h2h-2025-02-24-debut'])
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
  const [announcement, release] = getActivities('hearts2hearts', 'all')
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
