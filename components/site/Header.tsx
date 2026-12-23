'use client'

import Link from 'next/link'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="no-print fixed inset-x-0 top-0 z-[55] border-b border-border/70 bg-background/82 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:pr-[17rem]">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-xl" aria-label="الصفحة الرئيسية — التجربة">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-royal text-gold">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M3.5 9.5a12 12 0 0 1 17 0" /><path d="M6.5 13a8 8 0 0 1 11 0" /><path d="M9.5 16.5a4 4 0 0 1 5 0" />
              <circle cx="12" cy="20" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-[15px] font-bold text-foreground sm:text-base">عبدالرحمن هشام</span>
            <span className="text-[10px] text-muted-foreground">مختبر الفيزياء التفاعلي</span>
          </span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  )
}
