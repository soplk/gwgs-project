export type ISODate = string

export interface DateRange {
  start: ISODate
  end: ISODate
}

export type MonthId = `${number}-${number}`

export type PeriodId = 'all' | MonthId

export interface PeriodOption {
  id: PeriodId
  label: string
}

export interface Artist {
  id: string
  nameKo: string
  nameEn: string
  searchAliases: string[]
  debutDate: ISODate | null
  agency: string | null
  coverage: { start: ISODate; end: ISODate } | null
  photo?: {
    src: string
    alt: string
    width: number
    height: number
    credit: string
    sourceUrl: string
  }
  isFictional?: boolean
}

export interface Song {
  id: string
  artistId: string
  title: string
  releaseDate: ISODate
  coverage: { start: ISODate; end: ISODate }
  checkedAt: ISODate | null
  periodSummaries: Partial<Record<PeriodId, string>>
}

export type ActivityCategory = 'release' | 'content' | 'broadcast' | 'fan' | 'concert'

export type ActivityStatus = 'done' | 'announced' | 'scheduled' | 'cancelled' | 'unverified'
export type EvidencePerspective = 'activity-strategy' | 'listening-motivation' | 'artist-competitiveness'

export interface ActivitySource {
  title: string | null
  outlet: string
  publishedAt: ISODate | null
  url: string | null
}

export interface Activity {
  id: string
  artistId: string
  songId: string | null
  // Calendar date used for the timeline: actual for completed activities, proposed for planned ones.
  date: ISODate
  category: ActivityCategory
  status: ActivityStatus
  title: string
  summary: string
  detail: string
  interpretation?: string
  caveat?: string
  officialSources?: ActivitySource[]
  articles: ActivitySource[]
  perspectives?: readonly Exclude<EvidencePerspective, 'listening-motivation'>[]
}

export type ReactionSourceType = 'community' | 'sns'

export type ListeningEvidence =
  | { kind: 'stated-motive'; behavior: string; reason: string }
  | { kind: 'prior-listening'; behavior: string }

interface ReactionPost {
  id: string
  platform: string
  sourceType: ReactionSourceType
  publishedAt: ISODate | null
}

export interface ReactionOriginal extends ReactionPost {
  kind: 'original'
  artistId: string
  songId: string
  checkedAt: ISODate
  sourceUrl: string
  summary: string
  topics: readonly string[]
  perspectives: readonly EvidencePerspective[]
  listeningEvidence?: ListeningEvidence
  relatedActivityIds: readonly string[]
}

export interface ReactionRepost extends ReactionPost {
  kind: 'repost'
  originalId: string
}

export interface ReactionSurvey {
  artistId: string
  songId: string
  platform: string
  sourceType: ReactionSourceType
  range: DateRange
  checkedAt: ISODate
}

export interface ReactionData {
  posts: readonly (ReactionOriginal | ReactionRepost)[]
  surveys: readonly ReactionSurvey[]
}

interface MelonObservationBase {
  date: ISODate
  sourceId: string
  source: string
  sourceUrl: string | null
  checkedAt: ISODate | null
}

export interface ChartedMelonObservation extends MelonObservationBase {
  status: 'charted'
  rank: number
  dailyUsers: number | null
}

export interface UnavailableMelonObservation extends MelonObservationBase {
  status: 'outside-chart' | 'unverified'
  rank: null
  dailyUsers: null
}

export type MelonObservation = ChartedMelonObservation | UnavailableMelonObservation

export type MelonObservationWithMetrics = MelonObservation & {
  dailyChange: number | null
  dailyChangeRate: number | null
  sevenDayAverage: number | null
}

export interface MelonChartData {
  song: string
  observations: MelonObservationWithMetrics[]
}

export type YoutubeContentType = 'original' | 'behind' | 'performance' | 'shorts'

export interface YoutubeVideo {
  publishedAt: ISODate
  type: YoutubeContentType
  views: number
}

export interface YoutubeData {
  baseDate: ISODate
  videos: YoutubeVideo[]
}

export interface AlbumRecord {
  title: string
  releaseDate: ISODate
  firstWeekSales: number | null
  baseDate: ISODate | null
}

export type ConcertStatus = 'held' | 'scheduled' | 'cancelled'

export interface ConcertRecord {
  date: ISODate
  city: string
  venue: string
  attendance: number | null
  status: ConcertStatus
}

export interface ConcertData {
  baseDate: ISODate
  events: ConcertRecord[]
}

export interface ArtistPerformance {
  artistId: string
  melon: MelonChartData | null
  youtube: YoutubeData | null
  albums: AlbumRecord[] | null
  concerts: ConcertData | null
}

export interface DataSource {
  label: string
  description: string
}
