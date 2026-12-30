'use client'

import { useRef } from 'react'
import { ArrowLeft, ChevronDown, FlaskConical, Laptop, Play, Router } from 'lucide-react'
import { SpectrumPanel } from './SpectrumPanel'
import { ScrollText } from '@/components/motion/ScrollText'
import { gsap, useGSAP } from '@/lib/gsap'
import { BRAND_CREATOR, BRAND_NAME, BRAND_SUBTITLE, MICROWAVE_LAB_ICON, MICROWAVE_LAB_LOGO } from '@/lib/logo'

const CHIPS = ['التردد 2.4 GHz', 'المسافة 1 – 10 m', 'الوحدة Mbit/s', 'الميكروويف OFF · ON']

function buildWave(amplitude: number, wavelength: number, phase = 0): string {
  const points: string[] = []
  for (let x = 0; x <= 260; x += 4) {
    const y = 28 + amplitude * Math.sin(x / wavelength + phase)
    points.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`)
  }
  return points.join(' ')
}

const WIFI_WAVE = buildWave(11, 13)
const INTERFERENCE_WAVE = buildWave(6, 6.2, 0.9)

function WaveStrip() {
  return (
    <div
      data-hero="wave"
      className="mt-6 max-w-md rounded-2xl border border-border bg-background/50 px-3.5 py-3"
    >
      <div className="flex items-center gap-3">
        <span
          data-hero-router
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-electric/40 bg-electric/10 text-electric shadow-[0_10px_24px_-14px_var(--electric)]"
        >
          <Router className="size-5" aria-hidden="true" />
          <span className="sr-only">الراوتر</span>
        </span>
        <svg viewBox="0 0 260 56" className="h-11 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" x2="260" y1="28" y2="28" stroke="var(--border)" strokeDasharray="2 5" />
          <path
            d={INTERFERENCE_WAVE}
            fill="none"
            stroke="var(--gold-strong)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d={WIFI_WAVE}
            fill="none"
            stroke="var(--electric)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="8 6"
            className="animate-wave-drift"
          />
        </svg>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold-strong">
          <Laptop className="size-5" aria-hidden="true" />
          <span className="sr-only">اللابتوب</span>
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        موجة كهرومغناطيسية عند <span className="mono-num text-foreground">2.4 GHz</span> تنتقل بين الراوتر واللابتوب،
        ويتداخل معها نطاق الميكروويف حول <span className="mono-num text-foreground">2.45 GHz</span>.
      </p>
    </div>
  )
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // One orchestrated opening sequence: badge, author, title words, lead, panel.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const words = gsap.utils.toArray<HTMLElement>('[data-hero-title] [data-word]', root)
        const compact = window.matchMedia('(max-width: 767px)').matches
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.05 })

        tl.from(q('[data-hero="brand"]'), { opacity: 0, y: 12, duration: 0.4 })
          .from(q('[data-hero="badge"]'), { opacity: 0, y: 12, duration: 0.35 }, '-=0.25')
          .from(q('[data-hero="author"]'), { opacity: 0, y: 12, duration: 0.4 }, '-=0.2')
          .from(q('[data-hero="latin"]'), { opacity: 0, y: 8, duration: 0.3 }, '-=0.3')
          .from(
            words,
            { opacity: 0, y: compact ? 18 : 26, duration: compact ? 0.45 : 0.55, stagger: compact ? 0.02 : 0.04 },
            '-=0.25',
          )
          .from(q('[data-hero="lead"]'), { opacity: 0, y: 14, duration: 0.45 }, '-=0.35')
          .from(q('[data-hero="actions"] > *'), { opacity: 0, y: 12, duration: 0.4, stagger: 0.06 }, '-=0.3')
          .from(q('[data-hero="wave"]'), { opacity: 0, y: 12, duration: 0.45 }, '-=0.35')
          .from(q('[data-hero="chip"]'), { opacity: 0, y: 6, duration: 0.3, stagger: 0.035 }, '-=0.25')
          .from(q('[data-hero="logo"]'), { opacity: 0, y: 14, duration: 0.45 }, '-=0.2')
          .from(q('[data-hero="panel"]'), { opacity: 0, y: 22, scale: 0.98, duration: compact ? 0.5 : 0.65 }, '-=0.8')

        // The scroll hint fades out as the reader moves into the research introduction.
        gsap.to(q('[data-hero-scroll]'), {
          autoAlpha: 0,
          y: 16,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top+=30', end: '+=320', scrub: true },
        })
      })

      // Desktop only: gentle depth while the hero leaves the viewport.
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to(q('[data-hero-copy]'), {
          y: -36,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.35 },
        })
        gsap.to(q('[data-hero-panel]'), {
          y: -60,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.35 },
        })
        gsap.fromTo(
          q('[data-hero-router]'),
          { rotationY: -10, rotationX: 6, transformPerspective: 520 },
          {
            rotationY: 14,
            rotationX: -6,
            y: -3,
            duration: 2.8,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          },
        )
        gsap.to(q('[data-hero-grid]'), {
          y: 48,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.45 },
        })
      })

      // Fine-pointer desktop: subtle magnetic hover on primary hero action buttons using quickTo.
      mm.add('(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const cleanups: (() => void)[] = []
        gsap.utils.toArray<HTMLElement>('[data-hero="actions"] > a', root).forEach((button) => {
          const xTo = gsap.quickTo(button, 'x', { duration: 0.35, ease: 'power3.out' })
          const yTo = gsap.quickTo(button, 'y', { duration: 0.35, ease: 'power3.out' })
          const onMove = (event: PointerEvent) => {
            const rect = button.getBoundingClientRect()
            const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.14
            const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.18
            xTo(dx)
            yTo(dy)
          }
          const onLeave = () => {
            xTo(0)
            yTo(0)
          }
          button.addEventListener('pointermove', onMove)
          button.addEventListener('pointerleave', onLeave)
          cleanups.push(() => {
            button.removeEventListener('pointermove', onMove)
            button.removeEventListener('pointerleave', onLeave)
          })
        })
        return () => cleanups.forEach((fn) => fn())
      })
    },
    { scope: rootRef },
  )

  return (
    <section id="hero" ref={rootRef} className="no-print relative overflow-hidden pt-24 sm:pt-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          data-hero-grid
          className="sci-grid absolute inset-0 opacity-70 will-change-transform [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
        />
        <div className="absolute inset-x-0 top-0 h-[26rem] bg-gradient-to-b from-primary/[0.09] via-transparent to-transparent" />
      </div>

      <div className="wrap pb-10 pt-8 sm:pb-14 sm:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <div data-hero-copy className="min-w-0">
            <div data-hero="brand" className="mb-5 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MICROWAVE_LAB_ICON}
                alt=""
                width={512}
                height={512}
                className="size-12 shrink-0 rounded-[22%] object-cover shadow-[0_0_24px_rgba(14,144,255,.5)] sm:size-14"
              />
              <span className="flex min-w-0 flex-col leading-tight">
                <span dir="ltr" className="text-left font-sans text-base font-extrabold tracking-[0.16em] text-foreground sm:text-lg">
                  {BRAND_NAME}
                </span>
                <span dir="ltr" className="truncate text-left text-[10px] tracking-wide text-muted-foreground sm:text-[11px]">
                  {BRAND_SUBTITLE}
                </span>
              </span>
            </div>

            <p
              data-hero="badge"
              className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/40 bg-gold/[0.08] px-3.5 py-1.5 text-[11px] font-medium text-gold-strong sm:text-xs"
            >
              <FlaskConical className="size-3.5" aria-hidden="true" />
              مشروع بحث فيزياء · الصف الثاني الثانوي — البكالوريا المصرية
            </p>

            <p data-hero="author" className="mt-5 font-serif text-2xl font-bold text-gold-strong sm:text-3xl">
              عبدالرحمن هشام
            </p>
            <p
              data-hero="latin"
              dir="ltr"
              className="mt-1 text-right font-sans text-[11px] font-medium tracking-[0.18em] text-muted-foreground sm:text-xs"
            >
              Abd Al-Rahman Hisham
            </p>

            <div data-hero-title>
              <ScrollText
                as="h1"
                reveal={false}
                text="استقصاء تداخل الواي فاي ومعدل نقل البيانات"
                highlights={['الواي فاي']}
                className="text-fluid-hero mt-2 font-serif font-bold text-foreground"
              />
            </div>

            <p data-hero="lead" className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              كيف يتغيّر معدل نقل البيانات (Mbit/s) في شبكة 2.4 GHz عندما يبتعد اللابتوب عن الراوتر؟ وهل يتغيّر الأمر عند
              تشغيل فرن ميكروويف؟ صمّمنا مختبرًا ثلاثي الأبعاد يجيب من نموذج رياضي مكشوف، بشرط الصدق العلمي: النتائج
              محاكاة توضيحية وليست قياسات حقيقية.
            </p>

            <WaveStrip />

            <div data-hero="actions" className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a
                href="#lab"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:text-base"
              >
                <Play className="size-4" aria-hidden="true" />
                ابدأ التجربة
              </a>
              <a
                href="/research/"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background/60 px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted sm:text-base"
              >
                استكشف البحث
                <ArrowLeft className="size-4" aria-hidden="true" />
              </a>
            </div>

            <ul
              data-hero="chips"
              className="mt-7 flex flex-wrap gap-2 text-[11px] text-muted-foreground"
              aria-label="ملخص إعدادات البحث"
            >
              {CHIPS.map((chip) => (
                <li
                  key={chip}
                  data-hero="chip"
                  className="rounded-full border border-border bg-background/60 px-3 py-1"
                >
                  {chip}
                </li>
              ))}
            </ul>

            <figure data-hero="logo" className="mt-7 max-w-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MICROWAVE_LAB_LOGO}
                alt={`${BRAND_NAME} — ${BRAND_SUBTITLE} — ${BRAND_CREATOR}`}
                width={1600}
                height={533}
                className="aspect-[1600/533] w-full rounded-2xl border border-border/60 shadow-[0_0_36px_rgba(14,116,233,.3)]"
              />
            </figure>
          </div>

          <div data-hero-panel className="min-w-0">
            <div data-hero="panel">
              <SpectrumPanel />
            </div>
          </div>
        </div>
      </div>

      <div className="wrap pb-10 sm:pb-14">
        <a
          href="/research/"
          data-hero-scroll
          className="group inline-flex items-center gap-3 rounded-full border border-border bg-background/60 py-2 pe-5 ps-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <span aria-hidden="true" className="flex h-9 w-6 items-start justify-center rounded-full border border-border pt-1.5">
            <span className="animate-scroll-dot block size-1.5 rounded-full bg-primary" />
          </span>
          <span className="font-medium">مرّر للأسفل — تبدأ الحكاية العلمية</span>
          <ChevronDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
