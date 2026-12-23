'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, Laptop, Microwave, Router, Signal, Waves } from 'lucide-react'
import { requestLabPreset } from '@/lib/lab-events'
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
    preset: 'router',
    cameraLabel: 'لقطة قريبة على الراوتر',
  },
  {
    title: 'اللابتوب',
    body: 'اللابتوب هو الطرف المستقبل الذي يُحسب عنده معدل النقل. المسافة بينه وبين الراوتر هي المتغير المستقل.',
    icon: Laptop,
    preset: 'laptop',
    cameraLabel: 'لقطة قريبة على اللابتوب',
  },
  {
    title: 'انتشار الإشارة',
    body: 'تنتقل الموجة بين الطرفين وتخضع للتخميد مع المسافة. المنظور العلوي يوضح المسار والمسافات r وs وp.',
    icon: Signal,
    preset: 'top',
    cameraLabel: 'منظور علوي للمسار',
  },
  {
    title: 'الميكروويف',
    body: 'الفرن يعمل قرب 2.45 GHz. عند تشغيله بالاستخدام الطبيعي يتسرب جزء ضئيل من الطاقة خارج الباب رغم التدريع.',
    icon: Microwave,
    preset: 'microwave',
    cameraLabel: 'لقطة قريبة على الميكروويف',
  },
  {
    title: 'التداخل ثم التجربة',
    body: 'تختلط الطاقة المتسربة بالإشارة فيرتفع الضجيج وينخفض معدل النقل. نعود للنظرة العامة، ثم تشغّل اختبار iperf3 التوضيحي وتراقب الفرق.',
    icon: Waves,
    preset: 'overview',
    cameraLabel: 'نظرة عامة على المشهد',
  },
]

function canUseCameraTour(): boolean {
  return window.matchMedia('(min-width: 1280px) and (prefers-reduced-motion: no-preference)').matches
}

/**
 * Cinematic prologue for the existing 3D lab. On wide screens the lab stage stays
 * sticky beside these stages while ScrollTrigger requests the matching camera
 * preset. Manual camera controls always remain available and are never blocked.
 */
export function LabStoryIntro() {
  const rootRef = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const list = rootRef.current
      if (!list) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-lab-story-step]', list)

      cards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 56%',
          end: 'bottom 44%',
          onToggle: (self) => {
            if (!self.isActive) return
            setActive(index)
            if (canUseCameraTour()) requestLabPreset(STAGES[index].preset)
          },
          onRefresh: (self) => {
            if (self.isActive) setActive(index)
          },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">جولة سينمائية</p>
          <h3 className="mt-1 font-serif text-lg font-bold text-foreground">من الراوتر إلى التداخل</h3>
        </div>
        <span className="mono-num shrink-0 rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground">
          {String(active + 1).padStart(2, '0')} / {String(STAGES.length).padStart(2, '0')}
        </span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        مرّر عبر المراحل الخمس. على الشاشات الكبيرة تتحرك الكاميرا ثلاثية الأبعاد مع كل مرحلة، ويمكنك دائمًا التحكم بها
        يدويًا من أزرار الكاميرا.
      </p>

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
                'rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] duration-300',
                isActive
                  ? 'border-primary/50 bg-card shadow-[0_22px_48px_-34px_var(--primary)]'
                  : 'border-border bg-background/35',
              )}
            >
              <div className="flex items-start gap-3">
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
                  {isLast ? (
                    <a
                      href="#lab-stage"
                      className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      ابدأ التجربة الآن
                      <ArrowLeft className="size-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
