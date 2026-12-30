import { guestbookLimits, type GuestbookSubmission } from '@/lib/guestbook'
import { listGuestbookEntries, removeGuestbookEntry, saveGuestbookEntry } from '@/lib/guestbook-db'

const noStore = { 'Cache-Control': 'no-store' }
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i

function parseSubmission(value: unknown): GuestbookSubmission | null {
  if (!value || typeof value !== 'object') return null
  const { id, nickname, body } = value as Partial<GuestbookSubmission>
  if (typeof id !== 'string' || !uuid.test(id) || typeof nickname !== 'string' || typeof body !== 'string') return null

  const name = nickname.trim()
  const message = body.trim()
  if (!name || !message || name.includes('\0') || message.includes('\0')) return null
  if ([...name].length > guestbookLimits.nickname || [...message].length > guestbookLimits.body) return null
  return { id, nickname: name, body: message }
}

export async function GET() {
  try {
    const entries = await listGuestbookEntries()
    return Response.json({ entries }, { headers: noStore })
  } catch {
    console.error('Could not read guestbook entries')
    return Response.json({ error: '글을 불러오지 못했어요.' }, { status: 503, headers: noStore })
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (contentType !== 'application/json') {
    return Response.json({ error: 'JSON 요청이 필요합니다.' }, { status: 415, headers: noStore })
  }

  const submission = parseSubmission(await request.json().catch(() => null))
  if (!submission) {
    return Response.json({ error: '닉네임은 1~20자, 글은 1~500자로 입력해 주세요.' }, { status: 400, headers: noStore })
  }

  try {
    const saved = await saveGuestbookEntry(submission)
    if (!saved) {
      return Response.json({ error: '이전 요청과 내용이 달라요. 다시 작성해 주세요.' }, { status: 409, headers: noStore })
    }
    return Response.json({ entry: saved.entry }, { status: saved.created ? 201 : 200, headers: noStore })
  } catch {
    console.error('Could not save a guestbook entry')
    return Response.json({ error: '글을 저장하지 못했어요. 다시 시도해 주세요.' }, { status: 503, headers: noStore })
  }
}

export async function DELETE(request: Request) {
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (contentType !== 'application/json') {
    return Response.json({ error: 'JSON 요청이 필요합니다.' }, { status: 415, headers: noStore })
  }

  const payload: unknown = await request.json().catch(() => null)
  if (!payload || typeof payload !== 'object') {
    return Response.json({ error: '삭제할 글을 확인해 주세요.' }, { status: 400, headers: noStore })
  }
  const { id } = payload as { id?: unknown }
  if (typeof id !== 'string' || !uuid.test(id)) {
    return Response.json({ error: '삭제할 글을 확인해 주세요.' }, { status: 400, headers: noStore })
  }

  try {
    const deleted = await removeGuestbookEntry(id)
    if (!deleted) {
      return Response.json({ error: '이미 삭제된 글이에요.' }, { status: 404, headers: noStore })
    }
    return Response.json({ deleted: true }, { headers: noStore })
  } catch {
    console.error('Could not delete a guestbook entry')
    return Response.json({ error: '글을 삭제하지 못했어요. 다시 시도해 주세요.' }, { status: 503, headers: noStore })
  }
}
