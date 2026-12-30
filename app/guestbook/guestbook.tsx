'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { guestbookLimits, type GuestbookEntry, type GuestbookSubmission } from '@/lib/guestbook'

const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Seoul',
})

const fieldClass = 'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
const ownershipStorageKey = 'guestbook-owned-entries-v1'

function readOwnershipTokens(): Record<string, string> {
  try {
    const saved = localStorage.getItem(ownershipStorageKey)
    const parsed: unknown = saved ? JSON.parse(saved) : {}
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return Object.fromEntries(Object.entries(parsed).filter(([id, token]) =>
      typeof id === 'string' && typeof token === 'string' && token.length <= 36,
    ))
  } catch {
    return {}
  }
}

export function Guestbook() {
  const [entries, setEntries] = useState<GuestbookEntry[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [nickname, setNickname] = useState('')
  const [body, setBody] = useState('')
  const [posting, setPosting] = useState(false)
  const [postError, setPostError] = useState('')
  const [postStatus, setPostStatus] = useState('')
  const [ownedEntries, setOwnedEntries] = useState<Record<string, string>>({})
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const pendingSubmission = useRef<GuestbookSubmission | null>(null)
  const postInFlight = useRef(false)

  useEffect(() => setOwnedEntries(readOwnershipTokens()), [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadEntries() {
      try {
        const response = await fetch('/api/guestbook', { signal: controller.signal, cache: 'no-store' })
        if (!response.ok) throw new Error('Could not load the guestbook')
        const { entries: saved }: { entries: GuestbookEntry[] } = await response.json()
        if (!controller.signal.aborted) setEntries(saved)
      } catch {
        if (!controller.signal.aborted) setLoadError(true)
      }
    }

    void loadEntries()
    return () => controller.abort()
  }, [loadAttempt])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (postInFlight.current || entries === null) return

    setPostError('')
    setPostStatus('')
    const name = nickname.trim()
    const message = body.trim()
    if (!name || !message || [...name].length > guestbookLimits.nickname || [...message].length > guestbookLimits.body) {
      setPostError('닉네임은 1~20자, 글은 1~500자로 입력해 주세요.')
      return
    }

    const previous = pendingSubmission.current
    const submission = previous?.nickname === name && previous.body === message
      ? previous
      : { id: crypto.randomUUID(), nickname: name, body: message, deleteToken: crypto.randomUUID() }
    pendingSubmission.current = submission
    postInFlight.current = true
    setPosting(true)

    try {
      const response = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      })
      if (!response.ok) {
        if (response.status === 409) pendingSubmission.current = null
        throw new Error('Could not save the entry')
      }
      const { entry }: { entry: GuestbookEntry } = await response.json()
      const nextOwnership = { ...readOwnershipTokens(), [entry.id]: submission.deleteToken }
      try {
        localStorage.setItem(ownershipStorageKey, JSON.stringify(nextOwnership))
        setOwnedEntries(nextOwnership)
      } catch {
        setDeleteError('삭제 권한을 이 브라우저에 저장하지 못했어요. 이 기기에서 페이지를 닫기 전에 글을 삭제해 주세요.')
      }
      setEntries((current) => [entry, ...(current ?? []).filter(({ id }) => id !== entry.id)]
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right.id.localeCompare(left.id))
        .slice(0, guestbookLimits.entries))
      pendingSubmission.current = null
      setBody('')
      setPostStatus('글을 남겼어요.')
    } catch {
      setPostError('글을 저장하지 못했어요. 다시 시도해 주세요.')
    } finally {
      postInFlight.current = false
      setPosting(false)
    }
  }

  async function handleDelete(entry: GuestbookEntry) {
    const deleteToken = ownedEntries[entry.id]
    if (!deleteToken || deletingId !== null) return
    if (!window.confirm('이 글을 삭제할까요? 삭제한 글은 복구할 수 없어요.')) return

    setDeleteError('')
    setDeletingId(entry.id)
    try {
      const response = await fetch('/api/guestbook', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entry.id, deleteToken }),
      })
      if (!response.ok) throw new Error('Could not delete the entry')
      const nextOwnership = { ...ownedEntries }
      delete nextOwnership[entry.id]
      localStorage.setItem(ownershipStorageKey, JSON.stringify(nextOwnership))
      setOwnedEntries(nextOwnership)
      setEntries((current) => current?.filter(({ id }) => id !== entry.id) ?? [])
    } catch {
      setDeleteError('글을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={handleSubmit} className="workspace-card space-y-4" aria-label="방명록 글 작성">
        <div className="space-y-1.5">
          <label htmlFor="guestbook-nickname" className="block text-sm font-semibold">닉네임</label>
          <input
            id="guestbook-nickname"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            aria-describedby="guestbook-nickname-limit"
            className={fieldClass}
            autoComplete="nickname"
            readOnly={posting}
            required
          />
          <p id="guestbook-nickname-limit" className="text-xs text-muted-foreground">20자까지 입력할 수 있어요.</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="guestbook-body" className="block text-sm font-semibold">남길 글</label>
          <textarea
            id="guestbook-body"
            rows={4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            aria-describedby="guestbook-body-limit"
            className={`${fieldClass} resize-y`}
            readOnly={posting}
            required
          />
          <p id="guestbook-body-limit" className="text-xs text-muted-foreground">500자까지 입력할 수 있어요.</p>
        </div>
        <Button type="submit" size="lg" disabled={posting || entries === null}>
          {posting ? '저장 중…' : '글 남기기'}
        </Button>
        {postError && <p role="alert" className="text-sm font-medium text-destructive">{postError}</p>}
        <p role="status" className="text-sm font-medium text-primary empty:hidden">{postStatus}</p>
      </form>

      <section className="workspace-card" aria-labelledby="guestbook-entries-heading">
        <h2 id="guestbook-entries-heading" className="workspace-heading">최근 글</h2>
        {loadError ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p role="alert" className="text-sm text-destructive">글을 불러오지 못했어요.</p>
            <Button type="button" variant="outline" onClick={() => {
              setLoadError(false)
              setLoadAttempt((attempt) => attempt + 1)
            }}>
              다시 불러오기
            </Button>
          </div>
        ) : entries === null ? (
          <p role="status" className="mt-4 text-sm text-muted-foreground">글을 불러오는 중이에요.</p>
        ) : entries.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">아직 남겨진 글이 없어요.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {entries.map((entry) => (
            <li key={entry.id} className="py-4 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="font-semibold">{entry.nickname}</p>
                  <div className="flex items-center gap-2">
                    <time className="text-xs text-muted-foreground" dateTime={entry.createdAt}>
                      {dateFormatter.format(new Date(entry.createdAt))}
                    </time>
                    {ownedEntries[entry.id] && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={deletingId !== null}
                        onClick={() => void handleDelete(entry)}
                        aria-label={`${entry.nickname}님의 글 삭제`}
                      >
                        {deletingId === entry.id ? '삭제 중…' : '삭제'}
                      </Button>
                    )}
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{entry.body}</p>
              </li>
            ))}
          </ul>
        )}
        {deleteError && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{deleteError}</p>}
      </section>
    </div>
  )
}
