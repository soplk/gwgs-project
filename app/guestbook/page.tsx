import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Guestbook } from './guestbook'

export const metadata: Metadata = { title: '방명록 — 활동 다이어리' }

export default function GuestbookPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-md text-sm font-semibold text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        활동 다이어리
      </Link>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight">방명록</h1>
      <Guestbook />
    </main>
  )
}
