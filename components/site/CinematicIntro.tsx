'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { BRAND_CREATOR, BRAND_NAME, BRAND_SUBTITLE, MICROWAVE_LAB_ICON, MICROWAVE_LAB_LOGO } from '@/lib/logo'

const SESSION_KEY = 'microwave-lab-intro-seen'
/** Total on-screen time before the fade-out starts (within the 4–7s brief). */
const INTRO_DURATION_MS = 5200
/** Reduced-motion users get a short static fade instead of the animation. */
const REDUCED_DURATION_MS = 900
const FADE_MS = 550

/**
 * Cinematic MICROWAVE LAB entry overlay: square icon reveal with
 * electromagnetic wave rings, then the wide logo, subtitle and creator.
 * Once per session, skippable, auto-dismisses, reduced-motion safe.
 * Fixed overlay with reserved aspect-ratio boxes — no layout shift.
 */
export function CinematicIntro() {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timersRef = useRef<number[]>([])

  const dismiss = useCallback(() => {
    setLeaving((already) => {
      if (already) return already
      timersRef.current.push(window.setTimeout(() => setVisible(false), FADE_MS))
      return true
    })
  }, [])

  useEffect(() => {
    let seen = false
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === '1'
      window.sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      seen = false
    }
    if (seen) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setVisible(true)
    const timer = window.setTimeout(dismiss, reduced ? REDUCED_DURATION_MS : INTRO_DURATION_MS)
    timersRef.current.push(timer)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    const timers = timersRef.current
    return () => {
      window.removeEventListener('keydown', onKey)
      timers.forEach((t) => window.clearTimeout(t))
      timersRef.current = []
    }
  }, [dismiss])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`مقدمة ${BRAND_NAME} — ${BRAND_CREATOR}`}
      className="no-print fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#04101f] px-5 py-8 text-center transition-opacity duration-500"
      style={{ opacity: leaving ? 0 : 1, pointerEvents: leaving ? 'none' : 'auto' }}
    >
      <style>{`
        @keyframes ml-icon-in { from { opacity: 0; transform: scale(.72) translateY(18px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes ml-ring { 0% { opacity: .75; transform: scale(.55); } 70% { opacity: .18; } 100% { opacity: 0; transform: scale(2.05); } }
        @keyframes ml-logo-in { from { opacity: 0; transform: translateY(26px) scale(.965); filter: blur(6px); } to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }
        @keyframes ml-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ml-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes ml-glow { 0%,100% { opacity: .5; } 50% { opacity: .95; } }
        @keyframes ml-skip-in { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .ml-anim, .ml-anim * { animation: none !important; }
        }
      `}</style>

      {/* Deep-navy ambient glow */}
      <div
        aria-hidden="true"
        className="ml-anim pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 62% 46% at 50% 38%, rgba(14,116,233,.34), transparent 65%), radial-gradient(ellipse 48% 34% at 50% 66%, rgba(0,180,255,.16), transparent 70%)',
          animation: 'ml-glow 3s ease-in-out infinite',
        }}
      />

      <div className="ml-anim relative flex w-full max-w-2xl flex-col items-center">
        {/* Square icon + electromagnetic wave rings */}
        <div className="relative flex size-[min(40vw,24vh,190px)] items-center justify-center">
          {[0, 0.8, 1.6].map((delay) => (
            <span
              key={delay}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-cyan-400/60 shadow-[0_0_24px_rgba(34,211,238,.35)]"
              style={{ animation: `ml-ring 2.4s cubic-bezier(.2,.6,.35,1) ${delay}s 2 both` }}
            />
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MICROWAVE_LAB_ICON}
            alt=""
            width={512}
            height={512}
            fetchPriority="high"
            className="relative aspect-square w-full rounded-[22%] shadow-[0_0_64px_rgba(14,144,255,.65)]"
            style={{ animation: 'ml-icon-in 1s cubic-bezier(.2,.8,.25,1) both' }}
          />
        </div>

        {/* Wide logo reveal */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={MICROWAVE_LAB_LOGO}
          alt={`${BRAND_NAME} — ${BRAND_SUBTITLE} — ${BRAND_CREATOR}`}
          width={1600}
          height={533}
          fetchPriority="high"
          className="mt-5 aspect-[1600/533] w-[min(92vw,640px)] rounded-2xl shadow-[0_0_54px_rgba(14,116,233,.4)]"
          style={{ animation: 'ml-logo-in 1.15s cubic-bezier(.2,.8,.25,1) 1.35s both' }}
        />

        <p
          dir="ltr"
          className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-cyan-200/90 sm:text-xs"
          style={{ animation: 'ml-rise .8s ease-out 2.35s both' }}
        >
          {BRAND_SUBTITLE}
        </p>
        <p
          dir="ltr"
          className="mt-1.5 font-serif text-xl font-bold tracking-wide text-[#f7f2e7] sm:text-2xl"
          style={{ animation: 'ml-rise .8s ease-out 2.65s both' }}
        >
          {BRAND_CREATOR}
        </p>
        <p
          className="mt-1 text-sm text-[#a9c3ea]"
          style={{ animation: 'ml-rise .8s ease-out 2.9s both' }}
        >
          مختبر الميكروويف والواي فاي
        </p>

        <div
          aria-hidden="true"
          className="mt-6 h-[3px] w-[min(70vw,340px)] origin-center rounded-full bg-gradient-to-l from-transparent via-cyan-400 to-transparent"
          style={{ animation: 'ml-line 3.6s ease-out .5s both' }}
        />

        <button
          type="button"
          onClick={dismiss}
          aria-label="تخطي المقدمة"
          className="mt-7 min-h-12 rounded-full border border-cyan-300/60 bg-cyan-400/10 px-7 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          style={{ animation: 'ml-skip-in .5s ease-out .3s both' }}
        >
          تخطي المقدمة
        </button>
      </div>
    </div>
  )
}
