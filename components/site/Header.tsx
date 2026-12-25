'use client'

import Link from 'next/link'
import { BRAND_NAME, MICROWAVE_LAB_ICON } from '@/lib/logo'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="no-print fixed inset-x-0 top-0 z-[55] border-b border-border/70 bg-background/82 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:pr-[17rem]">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-xl"
          aria-label={`الصفحة الرئيسية — ${BRAND_NAME} — عبدالرحمن هشام`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MICROWAVE_LAB_ICON}
            alt=""
            width={512}
            height={512}
            className="size-10 shrink-0 rounded-[22%] object-cover shadow-[0_0_18px_rgba(14,144,255,.45)]"
          />
          <span className="flex flex-col leading-tight">
            <span dir="ltr" className="text-left font-sans text-[13px] font-extrabold tracking-[0.14em] text-foreground sm:text-sm">
              {BRAND_NAME}
            </span>
            <span className="text-[10px] text-muted-foreground">عبدالرحمن هشام · مختبر الفيزياء التفاعلي</span>
          </span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  )
}
