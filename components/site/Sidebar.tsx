'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, FlaskConical, GraduationCap, Library, LineChart, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { LOGO_DATA_URI } from '@/lib/logo'

export const PAGES = [
  { href: '/', label: 'التجربة', desc: 'المختبر والمحاكاة', icon: FlaskConical },
  { href: '/research/', label: 'سؤال البحث', desc: 'الأساس العلمي والفرضية', icon: BookOpen },
  { href: '/evidence/', label: 'القياسات المنشورة', desc: 'الأدلة والمقارنة والخريطة', icon: LineChart },
  { href: '/method/', label: 'المنهجية', desc: 'النموذج والتفسير والحدود', icon: Library },
  { href: '/sources/', label: 'المصادر', desc: 'المراجع والمسرد', icon: Library },
  { href: '/teacher/', label: 'للمعلم', desc: 'العرض والتقرير والمساعد', icon: GraduationCap },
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
              'flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 transition-colors',
              active
                ? 'border-primary/50 bg-primary/10 text-foreground'
                : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="size-5 shrink-0 text-gold" aria-hidden="true" />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">{p.label}</span>
              <span className="text-[11px] opacity-80">{p.desc}</span>
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

export function Sidebar() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="فتح القائمة الجانبية"
        aria-expanded={open}
        className="no-print fixed top-[4.5rem] right-3 z-40 flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background/90 px-3 text-sm font-semibold shadow backdrop-blur lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" /> الصفحات
      </button>
      {open && (
        <button aria-label="إغلاق القائمة" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />
      )}
      <aside
        aria-label="القائمة الجانبية"
        className={cn(
          'no-print fixed inset-y-0 right-0 z-50 flex w-64 flex-col border-l border-border bg-background/95 shadow-xl backdrop-blur-xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 border-b border-border p-4 pt-20 lg:pt-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_DATA_URI} alt="شعار Abd Al-Rahman Hisham" className="size-12 rounded-xl object-contain" />
          <span className="flex flex-col leading-tight">
            <span className="font-serif font-bold">مختبر الميكروويف</span>
            <span className="text-[11px] text-muted-foreground" dir="ltr">Abd Al-Rahman Hisham</span>
          </span>
          <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق القائمة الجانبية" className="mr-auto flex size-10 items-center justify-center rounded-xl border border-border lg:hidden">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto">
          <NavList onNavigate={() => setOpen(false)} />
        </div>
        <p className="mt-auto border-t border-border p-3 text-[11px] leading-relaxed text-muted-foreground">
          المحاكاة توضيحية تعليمية — ليست قياسات حقيقية.
        </p>
      </aside>
    </>
  )
}
