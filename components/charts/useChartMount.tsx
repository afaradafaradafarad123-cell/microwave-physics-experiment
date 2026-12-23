'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Mounts a chart when it scrolls into view and plays its entrance draw once.
 * After the entrance finishes, later data changes render instantly, so dragging
 * the distance slider never triggers repeated animations.
 */
export function useChartMount(duration = 1000, enabled = true) {
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || !enabled) return

    if (reduceMotion) {
      setReady(true)
      setAnimate(false)
      return
    }

    if (typeof IntersectionObserver === 'undefined') {
      setReady(true)
      return
    }

    let timer = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        setReady(true)
        setAnimate(true)
        timer = window.setTimeout(() => setAnimate(false), duration + 200)
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.2 },
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [reduceMotion, duration, enabled])

  return { ref, ready, animate }
}

export function ChartSkeleton() {
  return (
    <div className="flex h-full w-full items-end gap-2 px-3 pb-5 pt-6" aria-hidden="true">
      {[34, 58, 44, 70, 52, 82, 64].map((height, index) => (
        <span key={index} className="flex-1 rounded-t-md bg-muted/70" style={{ height: `${height}%` }} />
      ))}
    </div>
  )
}
