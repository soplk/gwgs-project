export const guestbookLimits = {
  nickname: 20,
  body: 500,
  entries: 50,
} as const

export interface GuestbookEntry {
  id: string
  nickname: string
  body: string
  createdAt: string
}

export interface GuestbookSubmission {
  id: string
  nickname: string
  body: string
  deleteToken: string
}
