'use client'

import { useRef, useState } from 'react'
import { Gauge, Microwave, Ruler } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

const VARIABLES = [
  {
    icon: 'ruler',
    label: 'المتغير المستقل',
    title: 'المسافة',
    value: '1 – 10 m',
    body: 'المسافة بين الراوتر واللابتوب، وتُقاس بالمتر بخطوة 0.5 m ضمن المدى 1–10 m.',
    accent: 'text-electric',
  },
  {
    icon: 'gauge',
    label: 'المتغير التابع',
    title: 'معدل نقل البيانات',
    value: 'Mbit/s',
    body: 'كمية البيانات المنقولة فعليًا خلال زمن محدد. تُقاس بوحدة Mbit/s، وليست MBytes ولا packets per second.',
    accent: 'text-gold-strong',
  },
  {
    icon: 'microwave',
    label: 'المقارنة الرئيسية',
    title: 'الميكروويف OFF مقابل ON',
    value: 'OFF / ON',
    body: 'نقارن خط الأساس عند إيقاف الفرن بمعدل النقل عند تشغيله بالاستخدام الطبيعي في أربعة مواضع مختلفة.',
    accent: 'text-accent',
  },
] as const

const ICONS = {
  ruler: Ruler,
  gauge: Gauge,
  microwave: Microwave,
} as const

/**
 * Three variables become the three scroll steps. The active variable is highlighted
 * on all screen sizes, while the sticky "research lens" (desktop) updates its
 * explanation and connector rail as the reader moves between them.
 */
export function VariablesStory() {
  const rootRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-variable-card]', root)
      cards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 56%',
          end: 'bottom 44%',
          onToggle: (self) => {
            if (self.isActive) setActive(index)
          },
          onRefresh: (self) => {
            if (self.isActive) setActive(index)
          },
        })
      })
    },
    { scope: rootRef },
  )

  const current = VARIABLES[active]
  const CurrentIcon = ICONS[current.icon]

  return (
    <article ref={rootRef} className="panel p-5 sm:p-6" aria-labelledby="variables-title">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id="variables-title" className="font-serif text-xl font-bold text-foreground">
          متغيرات الدراسة
        </h3>
        <span className="mono-num text-[11px] text-muted-foreground" aria-hidden="true">
          {String(active + 1).padStart(2, '0')} / {String(VARIABLES.length).padStart(2, '0')}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-start">
        <div data-variable-cards className="grid gap-3">
          {VARIABLES.map((variable, index) => {
            const Icon = ICONS[variable.icon]
            const isActive = index === active
            return (
              <div
                key={variable.label}
                data-variable-card
                data-active={isActive ? '' : undefined}
                className={cn(
                  'rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow] duration-300',
                  isActive
                    ? 'border-primary/50 bg-primary/[0.06] shadow-[0_18px_44px_-32px_var(--primary)]'
                    : 'border-border bg-background/40',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Icon className={cn('size-4', variable.accent)} aria-hidden="true" />
                    {variable.label}
                  </span>
                  <span className="mono-num rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                    {variable.value}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-foreground">{variable.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground lg:sr-only">{variable.body}</p>
              </div>
            )
          })}
        </div>

        <div
          aria-hidden="true"
          className="hidden lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-3 lg:rounded-2xl lg:border lg:border-border lg:bg-background/45 lg:p-4"
        >
          <p className="eyebrow">العدسة البحثية</p>

          <div className="relative ms-1 ps-6">
            <span className="absolute start-0 top-1.5 bottom-1.5 w-px bg-border" />
            <span
              className="absolute start-0 top-1.5 h-[calc(100%-0.75rem)] w-px origin-top bg-primary transition-transform duration-500 ease-out"
              style={{ transform: `scaleY(${(active + 1) / VARIABLES.length})` }}
            />
            {VARIABLES.map((variable, index) => (
              <div
                key={variable.label}
                className={cn(
                  'relative flex items-center gap-2 py-1.5 text-xs transition-colors duration-300',
                  index === active ? 'font-semibold text-foreground' : 'text-muted-foreground',
                )}
              >
                <span
                  className={cn(
                    'absolute -start-[1.6rem] size-2.5 rounded-full border transition-colors duration-300',
                    index <= active ? 'border-primary bg-primary' : 'border-border bg-background',
                  )}
                />
                {variable.label}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-primary/25 bg-primary/[0.05] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <CurrentIcon className={cn('size-4', current.accent)} />
                {current.label}
              </span>
              <span className="mono-num rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                {current.value}
              </span>
            </div>
            <p className="mt-2 font-serif text-lg font-bold text-foreground">{current.title}</p>
            <p className="mt-1.5 min-h-[4.5rem] text-xs leading-relaxed text-muted-foreground">{current.body}</p>
            <div className="mt-3 flex gap-1.5">
              {VARIABLES.map((variable, index) => (
                <span
                  key={variable.label}
                  className={cn(
                    'h-1 flex-1 rounded-full transition-colors duration-300',
                    index === active ? 'bg-primary' : 'bg-border',
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
