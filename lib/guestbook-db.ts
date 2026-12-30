import 'server-only'

import { createHash } from 'node:crypto'
import { neon } from '@neondatabase/serverless'
import { guestbookLimits, type GuestbookEntry, type GuestbookSubmission } from '@/lib/guestbook'

type GuestbookRow = Omit<GuestbookEntry, 'createdAt'> & { createdAt: Date }

function getSql() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) throw new Error('DATABASE_URL is missing')
  return neon(databaseUrl)
}

function serializeEntry(row: GuestbookRow): GuestbookEntry {
  return { ...row, createdAt: row.createdAt.toISOString() }
}

export async function listGuestbookEntries(): Promise<GuestbookEntry[]> {
  const sql = getSql()
  const rows = await sql`
    SELECT id, nickname, body, created_at AS "createdAt"
    FROM guestbook_entries
    ORDER BY created_at DESC, id DESC
    LIMIT ${guestbookLimits.entries}
  ` as GuestbookRow[]
  return rows.map(serializeEntry)
}

export async function saveGuestbookEntry({ id, nickname, body, deleteToken }: GuestbookSubmission) {
  const sql = getSql()
  const deleteTokenHash = createHash('sha256').update(deleteToken).digest('hex')
  const inserted = await sql`
    INSERT INTO guestbook_entries (id, nickname, body, delete_token_hash)
    VALUES (${id}, ${nickname}, ${body}, ${deleteTokenHash})
    ON CONFLICT (id) DO NOTHING
    RETURNING id, nickname, body, created_at AS "createdAt"
  ` as GuestbookRow[]
  if (inserted[0]) return { entry: serializeEntry(inserted[0]), created: true }

  const existing = await sql`
    SELECT id, nickname, body, created_at AS "createdAt"
    FROM guestbook_entries
    WHERE id = ${id}
      AND nickname = ${nickname}
      AND body = ${body}
      AND delete_token_hash = ${deleteTokenHash}
  ` as GuestbookRow[]
  return existing[0] ? { entry: serializeEntry(existing[0]), created: false } : null
}

export async function removeGuestbookEntry(id: string, deleteToken: string) {
  const sql = getSql()
  const deleteTokenHash = createHash('sha256').update(deleteToken).digest('hex')
  const deleted = await sql`
    DELETE FROM guestbook_entries
    WHERE id = ${id} AND delete_token_hash = ${deleteTokenHash}
    RETURNING id
  ` as { id: string }[]
  return deleted.length > 0
}
