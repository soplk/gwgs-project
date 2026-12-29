export type ISODate = string

export type PeriodId = 'all' | '2025-03' | '2025-02'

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
  isFictional?: boolean
}

export type ActivityCategory = 'release' | 'content' | 'broadcast' | 'fan' | 'concert'

export type ActivityStatus = 'done' | 'announced' | 'scheduled' | 'cancelled' | 'unverified'

export interface ArticleRef {
  title: string | null
  outlet: string
  publishedAt: ISODate | null
  url: string | null
}

export interface Activity {
  id: string
  artistId: string
  date: ISODate
  category: ActivityCategory
  status: ActivityStatus
  title: string
  summary: string
  detail: string
  interpretation?: string
  caveat?: string
  articles: ArticleRef[]
}

export interface MelonObservation {
  date: ISODate
  rank: number
  dailyUsers: number | null
  source: string
}

export interface MelonChartData {
  song: string
  observations: MelonObservation[]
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
