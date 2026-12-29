import type { Artist, PeriodId } from '@/lib/types'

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

export const periodSummaries: Record<string, Partial<Record<PeriodId, string>>> = {
  hearts2hearts: {
    all: '2월 24일 데뷔 싱글 <The Chase>를 발매했습니다. 멜론 일간 순위는 3월 3일 100위에서 3월 24일 34위로 올랐고, 3월 31일 36위를 기록했습니다.',
    '2025-03':
      '멜론 뮤직웨이브 출연이 3월 6일로 예고됐습니다. 같은 달 멜론 일간 순위는 100위에서 34위까지 올랐습니다.',
    '2025-02':
      '2월 24일 데뷔 싱글 <The Chase>를 발매했습니다. 이 기간에 확인한 멜론 순위는 없습니다.',
  },
  'team-a': {
    all: '2월 17일 데뷔 미니앨범 <First Light>를 발매하고 초동 42,380장을 기록했습니다. 3월 서울·부산 단독 공연을 개최했고, 멜론 순위는 3월 12일 29위로 가장 높았습니다.',
    '2025-03':
      '퍼포먼스 비디오 공개 이후 3월 12일 멜론 29위를 기록했습니다. 서울·부산 공연 2회를 개최했고 타이베이 공연은 취소됐습니다.',
    '2025-02':
      '2월 17일 데뷔 미니앨범 <First Light>를 발매했습니다. 멜론 일간 순위는 88위로 시작해 2월 28일 61위까지 올랐습니다.',
  },
}
