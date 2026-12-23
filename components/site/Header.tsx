'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { ActionButton } from '@/components/ui/action-button'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '#research', label: 'سؤال البحث' },
  { href: '#science', label: 'الأساس العلمي' },
  { href: '#lab', label: 'المختبر' },
  { href: '#charts', label: 'الرسوم' },
  { href: '#compare', label: 'المقارنة' },
  { href: '#map', label: 'الخريطة' },
  { href: '#assistant', label: 'المساعد' },
  { href: '#evidence', label: 'الأدلة' },
  { href: '#model', label: 'النموذج' },
  { href: '#method', label: 'المنهجية' },
  { href: '#teacher', label: 'للمعلم' },
  { href: '#report', label: 'التقرير' },
]

export function Header() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/82 backdrop-blur-xl">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#hero" className="flex min-h-11 items-center gap-2.5 rounded-xl" aria-label="عبدالرحمن هشام — الانتقال إلى بداية الصفحة">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-royal text-gold">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M3.5 9.5a12 12 0 0 1 17 0" />
              <path d="M6.5 13a8 8 0 0 1 11 0" />
              <path d="M9.5 16.5a4 4 0 0 1 5 0" />
              <circle cx="12" cy="20" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-[15px] font-bold text-foreground sm:text-base">عبدالرحمن هشام</span>
            <span className="text-[10px] text-muted-foreground">مختبر الفيزياء التفاعلي</span>
          </span>
        </a>

        <nav
          className="no-scrollbar hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex xl:justify-center"
          aria-label="التنقل بين أقسام الموقع"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-lg px-2 py-2 text-[12.5px] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:px-2.5 xl:text-[13px]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <ActionButton
            variant="outline"
            size="icon"
            className="border-border/80 bg-background/60 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'إغلاق قائمة التنقل' : 'فتح قائمة التنقل'}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </ActionButton>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          'overflow-hidden border-t border-border bg-background/95 backdrop-blur-xl transition-[max-height,opacity] duration-200 lg:hidden',
          open ? 'max-h-[32rem] opacity-100' : 'pointer-events-none max-h-0 opacity-0',
        )}
      >
        <nav className="wrap grid grid-cols-2 gap-1.5 py-3 sm:grid-cols-3" aria-label="قائمة التنقل للجوّال">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-xl border border-border bg-card/60 px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
