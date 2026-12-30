import type { Artist } from '@/lib/types'

export const artists: Artist[] = [
  {
    id: 'hearts2hearts',
    nameKo: '하츠투하츠',
    nameEn: 'Hearts2Hearts',
    searchAliases: ['하투하', 'h2h'],
    debutDate: '2025-02-24',
    agency: 'SM엔터테인먼트',
    coverage: { start: '2025-02-24', end: '2025-06-29' },
    photo: {
      src: '/artists/hearts2hearts.jpg',
      alt: '하늘색 배경에 분홍색과 흰색 의상을 입은 하츠투하츠의 공식 프로필',
      width: 960,
      height: 960,
      credit: 'SMTOWN OFFICIAL JAPAN',
      sourceUrl: 'https://smtown-official.jp/pickup/',
    },
  },
  {
    id: 'enhypen',
    nameKo: '엔하이픈',
    nameEn: 'ENHYPEN',
    searchAliases: [],
    debutDate: null,
    agency: null,
    coverage: null,
    photo: {
      src: '/artists/enhypen.jpg',
      alt: '소파와 테이블 주변에 모인 엔하이픈의 DUSK 콘셉트 공식 프로필',
      width: 960,
      height: 540,
      credit: 'BELIFT LAB',
      sourceUrl: 'https://beliftlab.com/artist/profile/ENHYPEN',
    },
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
