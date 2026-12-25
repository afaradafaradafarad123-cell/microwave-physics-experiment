'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, FlaskConical, GraduationCap, Library, LineChart, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { LOGO_DATA_URI } from '@/lib/logo'

export const PAGES = [
  { href: '/', label: 'التجربة', en: 'Home / Experiment', desc: 'المختبر والمحاكاة', icon: FlaskConical },
  { href: '/research/', label: 'سؤال البحث', en: 'Research', desc: 'الأساس العلمي والفرضية', icon: BookOpen },
  { href: '/evidence/', label: 'القياسات المنشورة', en: 'Evidence', desc: 'الأدلة والمقارنة والخريطة', icon: LineChart },
  { href: '/method/', label: 'المنهجية', en: 'Method', desc: 'النموذج والتفسير والحدود', icon: Library },
  { href: '/sources/', label: 'المصادر', en: 'Sources', desc: 'المراجع والمسرد', icon: Library },
  { href: '/teacher/', label: 'للمعلم', en: 'Teacher', desc: 'العرض والتقرير والمساعد', icon: GraduationCap },
]

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="صفحات الموقع" className="flex flex-col gap-1.5 p-3">
      {PAGES.map((p) => {
        const active = p.href === '/' ? pathname === '/' : pathname.startsWith(p.href)
        const Icon = p.icon
        return (
          <Link
            key={p.href}
            href={p.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              // Active state is a shape (inline-start bar) + weight, not colour alone.
              'group relative flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 transition-colors',
              'before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-full before:bg-electric before:opacity-0 before:transition-opacity',
              active
                ? 'border-primary/50 bg-primary/10 text-foreground before:opacity-100'
                : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon
              className={cn('size-5 shrink-0', active ? 'text-electric' : 'text-muted-foreground group-hover:text-electric')}
              aria-hidden="true"
            />
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className={cn('text-sm', active ? 'font-bold' : 'font-semibold')}>{p.label}</span>
              <span className="text-[11px] opacity-80">{p.desc}</span>
            </span>
            <span
              dir="ltr"
              lang="en"
              className={cn(
                'max-w-24 shrink-0 text-end text-[10px] leading-tight font-semibold tracking-[0.12em] uppercase',
                active ? 'text-electric' : 'text-muted-foreground/80',
              )}
            >
              {p.en}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

export function Sidebar() {
  const [open, setOpen] = useState(false)
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const wasOpenRef = useRef(false)
  const suppressFocusReturnRef = useRef(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Move focus into the drawer on open and back to the trigger on close.
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true
      closeButtonRef.current?.focus()
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false
      // Navigating to another page should not yank focus back to the trigger.
      if (!suppressFocusReturnRef.current) openButtonRef.current?.focus()
      suppressFocusReturnRef.current = false
    }
  }, [open])

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="فتح القائمة الجانبية"
        aria-expanded={open}
        aria-controls="site-sidebar"
        className="no-print fixed top-[4.5rem] right-3 z-40 flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background/90 px-3 text-sm font-semibold shadow backdrop-blur lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" /> الصفحات
      </button>
      {open && (
        <button aria-label="إغلاق القائمة" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />
      )}
      <aside
        id="site-sidebar"
        aria-label="القائمة الجانبية"
        className={cn(
          // Closed drawer is visibility:hidden on mobile so its links leave
          // the tab order; on lg it is always visible.
          'no-print fixed inset-y-0 right-0 z-50 flex w-64 flex-col border-l border-border bg-background/95 shadow-xl backdrop-blur-xl transition-[transform,visibility] duration-200 lg:visible lg:translate-x-0 lg:shadow-none',
          open ? 'visible translate-x-0' : 'invisible translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 border-b border-border p-4 pt-20 lg:pt-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_DATA_URI} alt="شعار Abd Al-Rahman Hisham" className="size-12 rounded-xl object-contain" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span dir="ltr" lang="en" className="text-[11px] font-bold tracking-[0.22em] text-electric uppercase">
              Microwave Lab
            </span>
            <span className="font-serif font-bold">مختبر الميكروويف</span>
            <span className="text-[11px] text-muted-foreground" dir="ltr">Abd Al-Rahman Hisham</span>
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="إغلاق القائمة الجانبية"
            aria-expanded={open}
            aria-controls="site-sidebar"
            className="mr-auto flex size-10 shrink-0 items-center justify-center rounded-xl border border-border lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto">
          <NavList
            onNavigate={() => {
              suppressFocusReturnRef.current = true
              setOpen(false)
            }}
          />
        </div>
        <p className="mt-auto border-t border-border p-3 text-[11px] leading-relaxed text-muted-foreground">
          المحاكاة توضيحية تعليمية — ليست قياسات حقيقية.
        </p>
      </aside>
    </>
  )
}
