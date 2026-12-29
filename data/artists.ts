import type { Artist } from '@/lib/types'

export const artists: Artist[] = [
  {
    id: 'hearts2hearts',
    nameKo: '하츠투하츠',
    nameEn: 'Hearts2Hearts',
    searchAliases: ['하투하', 'h2h'],
    debutDate: '2025-02-24',
    agency: null,
    coverage: { start: '2025-02-24', end: '2025-03-31' },
  },
  {
    id: 'enhypen',
    nameKo: '엔하이픈',
    nameEn: 'ENHYPEN',
    searchAliases: [],
    debutDate: null,
    agency: null,
    coverage: null,
  },
  {
    id: 'team-a',
    nameKo: '가상 팀 A',
    nameEn: 'Team A (Sample)',
    searchAliases: ['팀a', 'teama', '가상'],
    debutDate: '2025-02-17',
    agency: '가상 레이블',
    coverage: { start: '2025-02-10', end: '2025-03-31' },
    isFictional: true,
  },
]

export const DEFAULT_ARTIST_ID = 'hearts2hearts'
