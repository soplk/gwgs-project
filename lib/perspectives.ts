import type { ContextActivityGroup } from '@/lib/diary'
import type { ReactionContext } from '@/lib/reactions'
import type { EvidencePerspective } from '@/lib/types'

export const defaultPerspective: EvidencePerspective = 'activity-strategy'

export function getPerspectiveEvidence(
  perspective: EvidencePerspective,
  activityGroups: readonly ContextActivityGroup[],
  reactions: ReactionContext,
) {
  return reactions.groups.map(({ key, range, items }) => ({
    key,
    range,
    activities: activityGroups.find((group) => group.key === key)?.items.filter((activity) =>
      perspective !== 'listening-motivation' && activity.perspectives?.includes(perspective),
    ) ?? [],
    originals: items.filter((post) =>
      post.perspectives.includes(perspective) && (perspective !== 'listening-motivation' || post.listeningEvidence),
    ),
  })).filter(({ activities, originals }) => activities.length > 0 || originals.length > 0)
}
