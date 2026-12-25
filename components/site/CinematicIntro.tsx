'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BRAND_CREATOR,
  BRAND_NAME,
  MICROWAVE_LAB_INTRO_BANNER,
  MICROWAVE_LAB_INTRO_BANNER_JPG,
} from '@/lib/logo'

const SESSION_KEY = 'microwave-lab-intro-seen'
/** Total on-screen time before the fade-out starts. */
const INTRO_DURATION_MS = 4600
/** Reduced-motion users get a short static fade instead of the animation. */
const REDUCED_DURATION_MS = 900
const FADE_MS = 550

/**
 * Cinematic MICROWAVE LAB entry overlay: the approved wide banner artwork
 * alone, full-screen on deep navy — the image already carries the brand
 * name, subtitle and creator, so no extra icon or text is layered on top.
 * Contained without distortion or cropping; subtle fade + slow zoom-in.
 * Once per session, skippable, auto-dismisses, reduced-motion safe.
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
      className="no-print fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#020b18] px-4 py-8 text-center transition-opacity duration-500"
      style={{ opacity: leaving ? 0 : 1, pointerEvents: leaving ? 'none' : 'auto' }}
    >
      <style>{`
        @keyframes ml-banner-in { from { opacity: 0; transform: scale(.965); } to { opacity: 1; transform: scale(1); } }
        @keyframes ml-banner-zoom { from { transform: scale(1); } to { transform: scale(1.035); } }
        @keyframes ml-skip-in { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .ml-anim, .ml-anim * { animation: none !important; }
        }
      `}</style>

      {/* The banner artwork alone — nothing layered over it */}
      <div
        className="ml-anim w-[min(96vw,1100px)]"
        style={{ animation: 'ml-banner-in 1.1s cubic-bezier(.2,.8,.25,1) both' }}
      >
        <picture
          className="block"
          style={{ animation: 'ml-banner-zoom 4.6s ease-out both' }}
        >
          <source srcSet={MICROWAVE_LAB_INTRO_BANNER} type="image/webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MICROWAVE_LAB_INTRO_BANNER_JPG}
            alt={`${BRAND_NAME} — Interactive Electromagnetic Research Laboratory — ${BRAND_CREATOR}`}
            width={1280}
            height={426}
            fetchPriority="high"
            className="aspect-[1280/426] w-full rounded-2xl object-contain shadow-[0_0_72px_rgba(14,116,233,.45)]"
          />
        </picture>
      </div>

      <button
        type="button"
        onClick={dismiss}
        aria-label="تخطي المقدمة"
        className="ml-anim mt-8 min-h-12 rounded-full border border-cyan-300/60 bg-cyan-400/10 px-7 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
        style={{ animation: 'ml-skip-in .5s ease-out .3s both' }}
      >
        تخطي المقدمة
      </button>
    </div>
  )
}
