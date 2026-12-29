import { FIRST_LIGHT_ID, THE_CHASE_ID } from '@/data/songs'
import type { ChartedMelonObservation, ISODate, MelonObservation } from '@/lib/types'

function gaisumObservation(date: ISODate, rank: number, dailyUsers: number): ChartedMelonObservation {
  return {
    date,
    status: 'charted',
    rank,
    dailyUsers,
    sourceId: 'gaisum-melon-daily',
    source: '가이섬 멜론 일간 차트',
    sourceUrl: `https://www.xn--o39an51b2re.com/chart/melon/daily/${date.replaceAll('-', '')}`,
    checkedAt: '2026-12-29',
  }
}

export const melonObservationsBySong: Partial<Record<string, MelonObservation[]>> = {
  [THE_CHASE_ID]: [
    gaisumObservation('2025-03-03', 100, 46600),
    gaisumObservation('2025-03-17', 38, 83869),
    gaisumObservation('2025-03-18', 38, 84639),
    gaisumObservation('2025-03-19', 38, 87302),
    gaisumObservation('2025-03-20', 38, 88342),
    gaisumObservation('2025-03-21', 40, 87950),
    gaisumObservation('2025-03-22', 42, 81280),
    gaisumObservation('2025-03-23', 34, 85987),
    gaisumObservation('2025-03-24', 34, 89571),
    gaisumObservation('2025-03-31', 36, 85918),
  ],
  [FIRST_LIGHT_ID]: [
    { date: '2025-02-18', rank: 88, dailyUsers: 38210 },
    { date: '2025-02-21', rank: 72, dailyUsers: 45930 },
    { date: '2025-02-28', rank: 61, dailyUsers: 51120 },
    { date: '2025-03-05', rank: 47, dailyUsers: 62480 },
    { date: '2025-03-12', rank: 29, dailyUsers: 94350 },
    { date: '2025-03-19', rank: 33, dailyUsers: 90120 },
    { date: '2025-03-26', rank: 41, dailyUsers: 78640 },
  ].map((observation): ChartedMelonObservation => ({
    ...observation,
    status: 'charted',
    sourceId: 'sample-melon-daily',
    source: '샘플 데이터',
    sourceUrl: null,
    checkedAt: null,
  })),
}
