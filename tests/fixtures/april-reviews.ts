import { aprilAnalysisRange, aprilOriginals, aprilScope, aprilStageVideo } from '@/tests/fixtures/april-reactions'
import type { ManualReview } from '@/lib/reviews'

export const aprilListeningReview: ManualReview = {
  songId: aprilScope.songId,
  range: aprilAnalysisRange,
  contextDays: 3,
  perspective: 'listening-motivation',
  sections: {
    observations: [
      {
        text: '공식 채널이 4월 11일 무대 영상을 공개했다.',
        evidence: [{ kind: 'activity', id: aprilStageVideo.id }],
      },
      {
        text: '4월 12~13일 멜론 일간 이용자 수가 5만 명에서 5만 7천 명으로 늘었다.',
        evidence: [
          { kind: 'observation', date: '2025-04-12', sourceId: 'sample-melon-daily' },
          { kind: 'observation', date: '2025-04-13', sourceId: 'sample-melon-daily' },
        ],
      },
    ],
    explanations: [{
      text: '무대에서 들은 후렴이 일부 청취자의 재청취 계기가 됐을 가능성이 있다.',
      evidence: [{ kind: 'reaction', id: aprilOriginals[0].id }],
    }],
    alternatives: [{
      text: '반등 이후에 올라온 별도 글에는 무대 공개 전부터 곡을 들었다는 진술이 있다.',
      evidence: [{ kind: 'reaction', id: aprilOriginals[1].id }],
    }],
    followUp: [{ text: '같은 요일의 이용자 수 변화와 다른 노출 경로를 추가로 확인한다.', evidence: [] }],
  },
}

export const aprilUnavailableReview: ManualReview = {
  ...aprilListeningReview,
  perspective: 'artist-competitiveness',
  sections: {
    observations: [],
    explanations: [{
      text: '후렴에 대한 이전 평가를 뒷받침하던 근거를 인용한 문장이다.',
      evidence: [{ kind: 'reaction', id: 'fixture-removed-original' }],
    }],
    alternatives: [],
    followUp: [{ text: '인용했던 원글의 공개 상태를 다시 확인한다.', evidence: [] }],
  },
}
