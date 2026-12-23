'use client'

import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

const CAUSAL_CHAIN = [
  {
    title: 'نطاق مشترك',
    body: 'قنوات الواي فاي عند 2.4 GHz تعمل قرب 2.45 GHz، وهو التردد الذي تبثّ عنده أفران الميكروويف.',
    hint: 'قنوات الواي فاي والفرن يتشاركان المنطقة نفسها من الطيف الترددي.',
  },
  {
    title: 'تسريب طاقة من الفرن',
    body: 'جزء ضئيل من طاقة الفرن يتسرب خارج باب الفرن رغم التدريع، خاصة أثناء عمل الفرن بالاستخدام العادي.',
    hint: 'جزء ضئيل من الطاقة يتسرب خارج الباب أثناء التشغيل العادي.',
  },
  {
    title: 'انخفاض جودة الإشارة',
    body: 'الطاقة المتسربة تختلط بإشارة الواي فاي فترفع الضجيج وتخفض نسبة الإشارة إلى الضجيج (SNR).',
    hint: 'الطاقة المتسربة تختلط بالإشارة فترفع الضجيج وتخفض SNR.',
  },
  {
    title: 'انخفاض معدل النقل',
    body: 'تحدث أخطاء في الحزم، فيخفض الراوتر معدل الإرسال ويعيد إرسال البيانات، فينخفض معدل النقل (Mbit/s).',
    hint: 'أخطاء الحزم وإعادة الإرسال تخفضان معدل النقل الفعلي.',
  },
]

function wavePath(x1: number, x2: number, y: number, amplitude: number, cycles: number, phase = 0): string {
  const steps = 56
  const points: string[] = []
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const x = x1 + (x2 - x1) * t
    const yy = y + amplitude * Math.sin(t * Math.PI * 2 * cycles + phase)
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yy.toFixed(1)}`)
  }
  return points.join(' ')
}

const WIFI_WAVE = wavePath(96, 342, 180, 11, 5.5)

// A sum of two frequencies: the clean 2.4 GHz wave plus the 2.45 GHz oven leakage.
const INTERFERENCE_WAVE = (() => {
  const steps = 96
  const points: string[] = []
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const x = 96 + (342 - 96) * t
    const yy =
      180 +
      9 * Math.sin(t * Math.PI * 2 * 5.5) +
      4.5 * Math.sin(t * Math.PI * 2 * 19 + 0.8) +
      2 * Math.sin(t * Math.PI * 2 * 31 + 1.9)
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yy.toFixed(1)}`)
  }
  return points.join(' ')
})()

const ARCS = [
  'M 198 108 Q 220 126 242 108',
  'M 182 110 Q 220 140 258 110',
  'M 166 112 Q 220 154 274 112',
]

const METER_SCALE = [0.92, 0.9, 0.74, 0.62]

/**
 * Scroll-linked scientific diagram: the reader moves through the four causal
 * steps while the visual scene (microwave leakage, interference, throughput
 * meter) updates and the signal path is drawn with GSAP ScrollTrigger.
 */
export function CausalStory() {
  const rootRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const steps = stepsRef.current
      if (!steps) return

      const cards = gsap.utils.toArray<HTMLElement>('[data-science-step]', steps)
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

      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-causal-wave]',
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: steps,
              start: 'top 68%',
              end: 'bottom 72%',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          },
        )
      })
    },
    { scope: rootRef },
  )

  const current = CAUSAL_CHAIN[active]
  const microwaveActive = active >= 1
  const interferenceActive = active >= 2
  const throughputActive = active >= 3

  return (
    <div ref={rootRef} className="panel mt-4">
      <div className="sci-grid-fine rounded-t-[1.25rem] border-b border-border bg-background/40 px-5 py-4 sm:px-6">
        <h3 className="font-serif text-xl font-bold text-foreground">
          السلسلة السببية: من تسريب الفرن إلى انخفاض المعدل
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          هذه سلسلة خطوات متتابعة حقيقية (لا مجرد ترقيم شكلي). كل خطوة تعتمد على التي قبلها.
        </p>
      </div>

      <div className="grid gap-0 lg:grid-cols-[0.94fr_1.06fr]">
        <div className="order-first p-5 sm:p-6 lg:order-none lg:min-h-[calc(100vh-5rem)] lg:border-e lg:border-border">
          <div className="lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow">المشهد العلمي</p>
                <p className="mt-1 font-serif text-lg font-bold text-foreground">{current.title}</p>
              </div>
              <span className="mono-num shrink-0 rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground">
                {String(active + 1).padStart(2, '0')} / {String(CAUSAL_CHAIN.length).padStart(2, '0')}
              </span>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background/60">
              <svg
                viewBox="0 0 440 312"
                className="h-auto w-full"
                role="img"
                aria-label={`رسم توضيحي للسلسلة السببية — المرحلة الحالية: ${current.title}. ${current.hint}`}
              >
                <defs>
                  <pattern id="causal-grid" width="22" height="22" patternUnits="userSpaceOnUse">
                    <path d="M 22 0 L 0 0 0 22" fill="none" stroke="var(--border)" strokeWidth="0.6" opacity="0.55" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="440" height="312" fill="url(#causal-grid)" />

                {/* Scene labels */}
                <text x="220" y="26" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">
                  مشهد توضيحي مبسّط — ليست أبعادًا حقيقية
                </text>

                {/* Microwave oven (top center) */}
                <g style={{ opacity: microwaveActive ? 1 : 0.72, transition: 'opacity 400ms ease' }}>
                  <rect
                    x="180"
                    y="48"
                    width="80"
                    height="50"
                    rx="9"
                    fill="var(--accent)"
                    fillOpacity={microwaveActive ? 0.16 : 0.07}
                    stroke="var(--accent)"
                    strokeWidth="1.6"
                    style={{ transition: 'fill-opacity 400ms ease' }}
                  />
                  <rect x="190" y="57" width="42" height="32" rx="5" fill="var(--background)" fillOpacity="0.55" stroke="var(--accent)" strokeWidth="1" />
                  <circle cx="246" cy="64" r="3.4" fill="none" stroke="var(--accent)" strokeWidth="1.1" />
                  <circle cx="246" cy="76" r="3.4" fill="none" stroke="var(--accent)" strokeWidth="1.1" />
                  <text x="220" y="116" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--foreground)">
                    الميكروويف
                  </text>
                  <text x="220" y="130" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)" direction="ltr">
                    2.45 GHz
                  </text>
                </g>

                {/* Leakage arcs */}
                <g style={{ opacity: active === 1 ? 1 : interferenceActive ? 0.8 : 0.25, transition: 'opacity 500ms ease' }}>
                  {ARCS.map((d, index) => (
                    <path
                      key={d}
                      d={d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={1.5 - index * 0.2}
                      strokeLinecap="round"
                      strokeDasharray="4 6"
                      className="animate-wave-drift"
                      opacity={1 - index * 0.22}
                    />
                  ))}
                </g>

                {/* Router (right) */}
                <g>
                  <rect x="346" y="198" width="52" height="22" rx="6" fill="var(--electric)" fillOpacity="0.14" stroke="var(--electric)" strokeWidth="1.5" />
                  <line x1="358" y1="198" x2="352" y2="182" stroke="var(--electric)" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="386" y1="198" x2="392" y2="182" stroke="var(--electric)" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="360" cy="209" r="2" fill="var(--electric)" />
                  <circle cx="369" cy="209" r="2" fill="var(--electric)" opacity="0.7" />
                  <circle cx="378" cy="209" r="2" fill="var(--electric)" opacity="0.45" />
                  <text x="372" y="242" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--foreground)">
                    الراوتر
                  </text>
                  <text x="372" y="256" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)" direction="ltr">
                    2.4 GHz
                  </text>
                </g>

                {/* Laptop (left) */}
                <g>
                  <rect x="44" y="192" width="50" height="31" rx="4" fill="var(--gold)" fillOpacity="0.12" stroke="var(--gold-strong)" strokeWidth="1.5" />
                  <rect x="37" y="223" width="64" height="5" rx="2.5" fill="var(--gold-strong)" fillOpacity="0.55" />
                  <text x="69" y="242" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--foreground)">
                    اللابتوب
                  </text>
                  <text x="69" y="256" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">
                    معدل النقل
                  </text>
                </g>

                {/* Wi-Fi signal path: soft dashed carrier + scroll-drawn trace */}
                <path
                  d={WIFI_WAVE}
                  fill="none"
                  stroke="var(--electric)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="9 7"
                  className="animate-wave-drift"
                  style={{ opacity: throughputActive ? 0.35 : 0.9, transition: 'opacity 500ms ease' }}
                />
                <path
                  data-causal-wave
                  d={WIFI_WAVE}
                  pathLength={1}
                  fill="none"
                  stroke="var(--electric)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={1}
                  style={{ opacity: throughputActive ? 0.4 : 0.95, transition: 'opacity 500ms ease' }}
                />

                {/* Interference overlay */}
                <path
                  d={INTERFERENCE_WAVE}
                  fill="none"
                  stroke="var(--gold-strong)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="3 4"
                  style={{ opacity: interferenceActive ? 0.95 : 0, transition: 'opacity 500ms ease' }}
                />

                {/* Throughput meter */}
                <g>
                  <text x="220" y="276" textAnchor="middle" fontSize="10.5" fill="var(--muted-foreground)">
                    مؤشر معدل النقل (توضيحي)
                  </text>
                  <rect x="120" y="284" width="200" height="7" rx="3.5" fill="var(--muted)" stroke="var(--border)" strokeWidth="0.8" />
                  <rect
                    x="120"
                    y="284"
                    width="200"
                    height="7"
                    rx="3.5"
                    fill={throughputActive ? 'var(--accent)' : 'var(--electric)'}
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'left center',
                      transform: `scaleX(${METER_SCALE[active]})`,
                      transition: 'transform 700ms ease, fill 500ms ease',
                    }}
                  />
                </g>
              </svg>
            </div>

            <p aria-live="polite" className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              <span className="font-semibold text-foreground">{current.title}: </span>
              {current.hint}
            </p>
          </div>
        </div>

        <ol ref={stepsRef} className="grid gap-3 p-5 sm:p-6" aria-label="خطوات السلسلة السببية">
          {CAUSAL_CHAIN.map((step, index) => {
            const isActive = index === active
            return (
              <li
                key={step.title}
                data-science-step
                data-active={isActive ? '' : undefined}
                className={cn(
                  'flex gap-4 rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] duration-300 sm:p-5',
                  isActive
                    ? 'border-primary/45 bg-card shadow-[0_20px_46px_-32px_var(--primary)]'
                    : 'border-border bg-background/35',
                )}
              >
                <span
                  className={cn(
                    'mono-num flex size-9 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition-colors duration-300',
                    isActive
                      ? 'border-primary/50 bg-primary/15 text-primary'
                      : 'border-accent/40 bg-accent/10 text-violet',
                  )}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-foreground sm:text-[15px]">{step.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
