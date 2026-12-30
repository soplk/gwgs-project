import type { Song } from '@/lib/types'

export const THE_CHASE_ID = 'hearts2hearts-the-chase'
export const STYLE_ID = 'hearts2hearts-style'
export const FIRST_LIGHT_ID = 'team-a-first-light'

export const songs: Song[] = [
  {
    id: THE_CHASE_ID,
    artistId: 'hearts2hearts',
    title: 'The Chase',
    releaseDate: '2025-02-24',
    coverage: { start: '2025-02-24', end: '2025-03-31' },
    checkedAt: '2026-12-30',
    periodSummaries: {
      all: '2월 24일 데뷔 싱글 〈The Chase〉를 발매했고, 3월 11일 〈더쇼〉에서 첫 음악방송 1위를 기록했습니다. 멜론 일간 순위는 3월 3일 100위에서 3월 24일 34위로 올랐습니다.',
      '2025-03':
        '3월 3일 퍼포먼스 비디오를 공개했고, 11일 〈더쇼〉 첫 1위에 이어 16일 〈인기가요〉에서 음악방송 활동을 마쳤습니다. 멜론 일간 순위는 24일 34위, 31일 36위였습니다.',
      '2025-02':
        '2월 24일 데뷔 싱글을 발매하고 팬 쇼케이스를 열었습니다. 26일 스튜디오 춤 영상을 공개하고 27일 〈엠카운트다운〉에서 데뷔 무대를 선보였습니다.',
    },
  },
  {
    id: STYLE_ID,
    artistId: 'hearts2hearts',
    title: 'STYLE',
    releaseDate: '2025-06-18',
    coverage: { start: '2025-06-18', end: '2025-06-29' },
    checkedAt: '2026-12-30',
    periodSummaries: {
      all: '6월 18일 디지털 싱글 〈STYLE〉로 첫 컴백했습니다. 19일 〈엠카운트다운〉에서 첫 컴백 무대를 선보였고, 20일 M2 퍼포먼스 영상과 22일 안무 연습 영상을 공개했습니다.',
      '2025-06': '6월 18일 발매와 카운트다운 라이브를 시작으로 19일 〈엠카운트다운〉, 20일 〈뮤직뱅크〉, 26일 〈엠카운트다운〉, 29일 〈인기가요〉 무대를 선보였습니다.',
    },
  },
  {
    id: FIRST_LIGHT_ID,
    artistId: 'team-a',
    title: 'First Light',
    releaseDate: '2025-02-17',
    coverage: { start: '2025-02-10', end: '2025-03-31' },
    checkedAt: null,
    periodSummaries: {
      all: '2월 17일 데뷔 미니앨범 <First Light>를 발매하고 초동 42,380장을 기록했습니다. 3월 서울·부산 단독 공연을 개최했고, 멜론 순위는 3월 12일 29위로 가장 높았습니다.',
      '2025-03':
        '퍼포먼스 비디오 공개 이후 3월 12일 멜론 29위를 기록했습니다. 서울·부산 공연 2회를 개최했고 타이베이 공연은 취소됐습니다.',
      '2025-02':
        '2월 17일 데뷔 미니앨범 <First Light>를 발매했습니다. 멜론 일간 순위는 88위로 시작해 2월 28일 61위까지 올랐습니다.',
    },
  },
]
