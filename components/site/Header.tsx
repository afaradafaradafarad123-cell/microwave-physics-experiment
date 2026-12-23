'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { ActionButton } from '@/components/ui/action-button'
import { cn } from '@/lib/utils'
import { gsap, useGSAP } from '@/lib/gsap'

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
  const [activeHref, setActiveHref] = useState<string | null>(null)
  const headerRef = useRef<HTMLElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const bar = progressRef.current
      if (!bar) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.25, invalidateOnRefresh: true },
          },
        )
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(bar, { autoAlpha: 0 })
      })
    },
    { scope: headerRef },
  )

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.href.slice(1))).filter(
      (section): section is HTMLElement => Boolean(section),
    )
    if (!sections.length || !('IntersectionObserver' in window)) return

    const visible = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id
          if (entry.isIntersecting) visible.set(id, entry.boundingClientRect.top)
          else visible.delete(id)
        }
        if (!visible.size) {
          setActiveHref(null)
          return
        }
        const closest = [...visible.entries()].sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0][0]
        setActiveHref(`#${closest}`)
      },
      { rootMargin: '-40% 0px -52% 0px', threshold: 0 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header
      ref={headerRef}
      className="no-print fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/82 backdrop-blur-xl"
    >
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
          {NAV_LINKS.map((link) => {
            const active = activeHref === link.href
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={active ? 'location' : undefined}
                className={cn(
                  'relative shrink-0 rounded-lg px-2 py-2 text-[12.5px] font-medium whitespace-nowrap transition-colors xl:px-2.5 xl:text-[13px]',
                  active
                    ? 'bg-primary/10 text-foreground after:absolute after:inset-x-2.5 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {link.label}
              </a>
            )
          })}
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
              aria-current={activeHref === link.href ? 'location' : undefined}
              className={cn(
                'flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors',
                activeHref === link.href
                  ? 'border-primary/50 bg-primary/10 text-foreground'
                  : 'border-border bg-card/60 text-foreground hover:border-primary/40 hover:bg-muted',
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-[3px] overflow-hidden">
        <span
          ref={progressRef}
          className="block h-full origin-right bg-gradient-to-l from-primary via-electric to-gold-strong"
        />
      </span>
    </header>
  )
}
