import type { ArtistPerformance, DataSource, YoutubeContentType } from '@/lib/types'

export const youtubeTypeLabels: Record<YoutubeContentType, string> = {
  original: '자체 콘텐츠',
  behind: '비하인드',
  performance: '퍼포먼스',
  shorts: '쇼츠',
}

export const performances: Omit<ArtistPerformance, 'melon'>[] = [
  {
    artistId: 'hearts2hearts',
    youtube: null,
    albums: [{ title: 'The Chase', releaseDate: '2025-02-24', firstWeekSales: null, baseDate: null }],
    concerts: null,
  },
  {
    artistId: 'team-a',
    youtube: {
      baseDate: '2025-03-31',
      videos: [
        { publishedAt: '2025-02-10', type: 'original', views: 1284000 },
        { publishedAt: '2025-02-17', type: 'original', views: 4920000 },
        { publishedAt: '2025-02-19', type: 'behind', views: 312000 },
        { publishedAt: '2025-02-24', type: 'behind', views: 268400 },
        { publishedAt: '2025-02-21', type: 'performance', views: 842000 },
        { publishedAt: '2025-02-18', type: 'shorts', views: 1530000 },
        { publishedAt: '2025-02-22', type: 'shorts', views: 980000 },
        { publishedAt: '2025-02-27', type: 'shorts', views: 640200 },
        { publishedAt: '2025-03-04', type: 'performance', views: 3215000 },
        { publishedAt: '2025-03-08', type: 'original', views: 702300 },
        { publishedAt: '2025-03-10', type: 'behind', views: 198500 },
        { publishedAt: '2025-03-17', type: 'behind', views: 224900 },
        { publishedAt: '2025-03-12', type: 'performance', views: 1104000 },
        { publishedAt: '2025-03-05', type: 'shorts', views: 2870000 },
        { publishedAt: '2025-03-09', type: 'shorts', views: 1912000 },
        { publishedAt: '2025-03-16', type: 'shorts', views: 1208000 },
        { publishedAt: '2025-03-23', type: 'shorts', views: 734500 },
      ],
    },
    albums: [{ title: 'First Light', releaseDate: '2025-02-17', firstWeekSales: 42380, baseDate: '2025-02-23' }],
    concerts: {
      baseDate: '2025-03-31',
      events: [
        { date: '2025-03-15', city: '서울', venue: '샘플 홀', attendance: 3200, status: 'held' },
        { date: '2025-03-22', city: '부산', venue: '샘플 아트센터', attendance: 2800, status: 'held' },
        { date: '2025-03-29', city: '타이베이', venue: '샘플 아레나', attendance: null, status: 'cancelled' },
        { date: '2025-04-12', city: '오사카', venue: '샘플 홀 오사카', attendance: null, status: 'scheduled' },
      ],
    },
  },
]

export const dataSources: Record<string, DataSource[]> = {
  hearts2hearts: [
    { label: '활동 연혁', description: '공식 발표 및 매체 보도 수동 기록' },
    { label: '멜론 일간 순위', description: '수록된 곡의 날짜별 차트 관측 기록' },
  ],
  enhypen: [{ label: '전체 항목', description: '수록된 자료 없음' }],
  'team-a': [
    { label: '전체 항목', description: '디자인 확인용 가상 데이터 · 실제 아티스트와 무관' },
  ],
}
