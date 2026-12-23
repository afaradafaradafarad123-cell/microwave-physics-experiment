'use client'

import { useCallback, useEffect, useState } from 'react'
import { LOGO_DATA_URI } from '@/lib/logo'

const SESSION_KEY = 'microwave-lab-intro-seen'

/**
 * Cinematic entry overlay: student logo + name, once per session,
 * skippable, auto-dismisses, and is skipped for reduced-motion users.
 */
export function CinematicIntro() {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const dismiss = useCallback(() => {
    setLeaving(true)
    window.setTimeout(() => setVisible(false), 550)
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setVisible(true)
    const timer = window.setTimeout(dismiss, 3500)
    return () => window.clearTimeout(timer)
  }, [dismiss])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="مقدمة الموقع"
      className="no-print fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#070d24] px-6 text-center transition-opacity duration-500"
      style={{ opacity: leaving ? 0 : 1 }}
    >
      <style>{`
        @keyframes intro-logo { from { opacity: 0; transform: scale(.8) translateY(14px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes intro-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes intro-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes intro-glow { 0%,100% { opacity: .45; } 50% { opacity: .9; } }
        @keyframes intro-particle { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translateY(-46vh); opacity: 0; } }
      `}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 50% 42%, rgba(37,99,235,.38), transparent 65%), radial-gradient(ellipse 45% 35% at 50% 60%, rgba(212,175,55,.18), transparent 70%)',
          animation: 'intro-glow 2.6s ease-in-out infinite',
        }}
      />
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[12%] size-1 rounded-full bg-[#f5d67b]"
          style={{
            left: `${6 + ((i * 53) % 88)}%`,
            animation: `intro-particle ${2.6 + (i % 5) * 0.45}s ease-out ${i * 0.14}s infinite`,
          }}
        />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_DATA_URI}
        alt="شعار Abd Al-Rahman Hisham"
        className="relative w-[min(78vw,430px)] rounded-3xl shadow-[0_0_70px_rgba(37,99,235,.55)]"
        style={{ animation: 'intro-logo 1.1s cubic-bezier(.2,.8,.25,1) both' }}
      />
      <p
        dir="ltr"
        className="relative mt-6 font-serif text-3xl font-bold tracking-wide text-[#f7f2e7] sm:text-4xl"
        style={{ animation: 'intro-rise .9s ease-out .45s both' }}
      >
        Abd Al-Rahman Hisham
      </p>
      <p
        className="relative mt-2 text-lg text-[#c9d6f5] sm:text-xl"
        style={{ animation: 'intro-rise .9s ease-out .75s both' }}
      >
        مختبر الميكروويف والواي فاي
      </p>
      <div
        aria-hidden="true"
        className="relative mt-7 h-[3px] w-[min(70vw,340px)] origin-center rounded-full bg-gradient-to-l from-transparent via-[#d4af37] to-transparent"
        style={{ animation: 'intro-line 2.9s ease-out .35s both' }}
      />
      <button
        type="button"
        onClick={dismiss}
        className="relative mt-8 min-h-12 rounded-full border border-[#d4af37]/70 px-7 text-sm font-semibold text-[#f5d67b] transition-colors hover:bg-[#d4af37]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]"
      >
        تخطي
      </button>
    </div>
  )
}
