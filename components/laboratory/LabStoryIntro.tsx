'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, Laptop, Microwave, Router, Signal, Waves } from 'lucide-react'
import { LAB_TOUR_PRESETS, emitLabTourProgress, requestLabPreset } from '@/lib/lab-events'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import type { CameraPreset } from '@/types/experiment'

const STAGES: {
  title: string
  body: string
  icon: typeof Router
  preset: CameraPreset
  cameraLabel: string
}[] = [
  {
    title: 'الراوتر',
    body: 'نبدأ من مصدر الإشارة: الراوتر يبثّ عند 2.4 GHz. نقرّب الكاميرا لنرى الهوائيات وموضع الجهاز في المشهد.',
    icon: Router,
    preset: LAB_TOUR_PRESETS[0],
    cameraLabel: 'لقطة قريبة على الراوتر',
  },
  {
    title: 'اللابتوب',
    body: 'اللابتوب هو الطرف المستقبل الذي يُحسب عنده معدل النقل. المسافة بينه وبين الراوتر هي المتغير المستقل.',
    icon: Laptop,
    preset: LAB_TOUR_PRESETS[1],
    cameraLabel: 'لقطة قريبة على اللابتوب',
  },
  {
    title: 'انتشار الإشارة',
    body: 'تنتقل الموجة بين الطرفين وتخضع للتخميد مع المسافة. المنظور العلوي يوضح المسار والمسافات r وs وp.',
    icon: Signal,
    preset: LAB_TOUR_PRESETS[2],
    cameraLabel: 'منظور علوي للمسار',
  },
  {
    title: 'الميكروويف',
    body: 'الفرن يعمل قرب 2.45 GHz. عند تشغيله بالاستخدام الطبيعي يتسرب جزء ضئيل من الطاقة خارج الباب رغم التدريع.',
    icon: Microwave,
    preset: LAB_TOUR_PRESETS[3],
    cameraLabel: 'لقطة قريبة على الميكروويف',
  },
  {
    title: 'التداخل ثم التجربة',
    body: 'تختلط الطاقة المتسربة بالإشارة فيرتفع الضجيج وينخفض معدل النقل. نعود للنظرة العامة، ثم تشغّل اختبار iperf3 التوضيحي وتراقب الفرق.',
    icon: Waves,
    preset: LAB_TOUR_PRESETS[4],
    cameraLabel: 'نظرة عامة على المشهد',
  },
]

/**
 * Scroll-linked 3D tour prologue for the interactive laboratory.
 * Uses a single top-level ScrollTrigger timeline with `scrub` + `ease: 'none'`
 * inside `gsap.matchMedia()` so desktop users glide smoothly along the 3D camera
 * spline while reduced-motion / compact screens keep a calm, static experience.
 * Manual camera controls always take priority over scroll scrubbing.
 */
export function LabStoryIntro() {
  const rootRef = useRef<HTMLOListElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const list = rootRef.current
      if (!list) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-lab-story-step]', list)
      const mm = gsap.matchMedia()

      // Highlight the stage currently passing the reading line across all viewports.
      cards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 58%',
          end: 'bottom 42%',
          refreshPriority: 1,
          onToggle: (self) => {
            if (self.isActive) setActive(index)
          },
          onRefresh: (self) => {
            if (self.isActive) setActive(index)
          },
        })
      })

      // Continuous scrubbed 3D camera dolly tour on desktop when motion is allowed.
      mm.add('(min-width: 1280px) and (prefers-reduced-motion: no-preference)', () => {
        const proxy = { t: 0 }
        const progressBar = progressBarRef.current

        if (progressBar) {
          gsap.set(progressBar, { scaleX: 0, transformOrigin: 'right center' })
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            id: 'lab-3d-camera-tour',
            trigger: list,
            start: 'top 62%',
            end: 'bottom 42%',
            scrub: 0.65,
            invalidateOnRefresh: true,
            refreshPriority: 0,
            onUpdate: (self) => {
              emitLabTourProgress(proxy.t, self.isActive)
            },
            onLeave: () => {
              emitLabTourProgress(1, false)
            },
            onLeaveBack: () => {
              emitLabTourProgress(0, false)
            },
            onRefresh: (self) => {
              if (self.isActive) emitLabTourProgress(self.progress, true)
            },
          },
        })

        // ease: 'none' keeps scroll position and 3D spline progress 1:1.
        tl.to(proxy, { t: 1, ease: 'none', duration: 1 }, 0)
        if (progressBar) {
          tl.to(progressBar, { scaleX: 1, ease: 'none', duration: 1 }, 0)
        }

        return () => {
          emitLabTourProgress(0, false)
        }
      })

      // Compact screens / reduced motion: still update the progress bar cleanly on scroll.
      mm.add('(max-width: 1279px) and (prefers-reduced-motion: no-preference)', () => {
        const progressBar = progressBarRef.current
        if (!progressBar) return
        gsap.set(progressBar, { scaleX: 0, transformOrigin: 'right center' })
        gsap.to(progressBar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 75%',
            end: 'bottom 45%',
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        })
      })

      return () => {
        emitLabTourProgress(0, false)
        mm.revert()
      }
    },
    { scope: rootRef },
  )

  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">جولة سينمائية 3D</p>
          <h3 className="mt-1 font-serif text-lg font-bold text-foreground">من الراوتر إلى التداخل</h3>
        </div>
        <span className="mono-num shrink-0 rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground">
          {String(active + 1).padStart(2, '0')} / {String(STAGES.length).padStart(2, '0')}
        </span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        مرّر عبر المراحل الخمس لتحريك الكاميرا ثلاثية الأبعاد بانسيابية متواصلة على مسار منحني، أو اضغط على أي مرحلة
        للانتقال إليها فورًا. التحكم اليدوي بالمشهد متاح دائمًا.
      </p>

      <div
        className="mt-3 h-1 w-full overflow-hidden rounded-full bg-border/70"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-right rounded-full bg-gradient-to-l from-primary via-electric to-accent"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <ol ref={rootRef} className="mt-3 grid gap-3" aria-label="مراحل الجولة السينمائية للمختبر">
        {STAGES.map((stage, index) => {
          const Icon = stage.icon
          const isActive = index === active
          const isLast = index === STAGES.length - 1
          return (
            <li
              key={stage.title}
              data-lab-story-step
              data-active={isActive ? '' : undefined}
              className={cn(
                'rounded-2xl border p-4 transition-[border-color,background-color,box-shadow,transform] duration-300',
                isActive
                  ? 'border-primary/50 bg-card shadow-[0_22px_48px_-34px_var(--primary)]'
                  : 'border-border bg-background/35 hover:border-border/80 hover:bg-background/55',
              )}
            >
              <button
                type="button"
                onClick={() => {
                  setActive(index)
                  emitLabTourProgress(index / (STAGES.length - 1), false)
                  requestLabPreset(stage.preset)
                }}
                className="flex w-full items-start gap-3 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-xl"
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300',
                    isActive
                      ? 'border-primary/50 bg-primary/15 text-primary'
                      : 'border-border bg-muted/60 text-muted-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span
                      className={cn(
                        'mono-num text-[11px] font-bold transition-colors duration-300',
                        isActive ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h4 className="text-sm font-semibold text-foreground">{stage.title}</h4>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">{stage.body}</p>
                  <p className="mt-2 hidden items-center gap-1.5 text-[11px] text-muted-foreground xl:inline-flex">
                    <span
                      className={cn(
                        'size-1.5 rounded-full transition-colors duration-300',
                        isActive ? 'bg-primary' : 'bg-border',
                      )}
                      aria-hidden="true"
                    />
                    {stage.cameraLabel}
                  </p>
                </div>
              </button>
              {isLast ? (
                <a
                  href="#lab-stage"
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  ابدأ التجربة الآن
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </a>
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
