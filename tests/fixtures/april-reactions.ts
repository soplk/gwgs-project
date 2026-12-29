import { FIRST_LIGHT_ID } from '@/data/songs'
import type { Activity, DateRange, ReactionOriginal, ReactionRepost, ReactionSurvey } from '@/lib/types'

export const aprilAnalysisRange: DateRange = { start: '2025-04-12', end: '2025-04-13' }
export const aprilPeriod: DateRange = { start: '2025-04-01', end: '2025-04-30' }
export const aprilScope = { artistId: 'team-a', songId: FIRST_LIGHT_ID }

export const aprilStageVideo: Activity = {
  ...aprilScope,
  id: 'fixture-stage-video',
  date: '2025-04-11',
  category: 'content',
  status: 'done',
  title: '무대 영상 공개',
  summary: '공식 채널에 무대 영상을 공개했다.',
  detail: '가상 팀 A의 4월 검수용 공식 활동이다.',
  perspectives: ['activity-strategy'],
  officialSources: [
    { title: '무대 영상', outlet: '가상 공식 채널', publishedAt: '2025-04-11', url: 'https://official.example.invalid/video' },
  ],
  articles: [
    { title: '무대 영상 공개 소식', outlet: '가상 매체 A', publishedAt: '2025-04-11', url: 'https://news-a.example.invalid/video' },
    { title: '무대 영상 공개 보도', outlet: '가상 매체 B', publishedAt: '2025-04-11', url: 'https://news-b.example.invalid/video' },
  ],
}

export const aprilOriginals: readonly ReactionOriginal[] = [
  {
    ...aprilScope,
    id: 'fixture-community-original',
    kind: 'original',
    platform: '가상 커뮤니티',
    sourceType: 'community',
    publishedAt: '2025-04-11',
    checkedAt: '2025-04-17',
    sourceUrl: 'https://community.example.invalid/original',
    summary: '무대에서 들은 후렴이 기억에 남아 곡을 다시 찾아 들었다고 밝혔다.',
    topics: ['후렴', '무대 영상'],
    perspectives: ['activity-strategy', 'listening-motivation', 'artist-competitiveness'],
    listeningEvidence: { kind: 'stated-motive', behavior: '곡을 다시 찾아 들었다.', reason: '무대에서 들은 후렴이 기억에 남았다.' },
    relatedActivityIds: [aprilStageVideo.id],
  },
  {
    ...aprilScope,
    id: 'fixture-sns-original',
    kind: 'original',
    platform: '가상 SNS',
    sourceType: 'sns',
    publishedAt: '2025-04-14',
    checkedAt: '2025-04-17',
    sourceUrl: 'https://sns.example.invalid/original',
    summary: '후렴은 좋았지만 무대 영상 공개 전부터 곡을 들었다고 밝혔다.',
    topics: ['후렴'],
    perspectives: ['listening-motivation', 'artist-competitiveness'],
    listeningEvidence: { kind: 'prior-listening', behavior: '무대 영상 공개 전부터 곡을 들었다.' },
    relatedActivityIds: [aprilStageVideo.id],
  },
]

export const aprilRepost: ReactionRepost = {
  id: 'fixture-repost',
  kind: 'repost',
  originalId: aprilOriginals[0].id,
  platform: '가상 재게시 플랫폼',
  sourceType: 'sns',
  publishedAt: '2025-04-15',
}

export const aprilSurveys: readonly ReactionSurvey[] = aprilOriginals.map(({ platform, sourceType }) => ({
  ...aprilScope,
  platform,
  sourceType,
  range: { start: '2025-04-09', end: '2025-04-16' },
  checkedAt: '2025-04-17',
}))
