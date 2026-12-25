'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

let registered = false

if (typeof window !== 'undefined' && !registered) {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
  // Avoid ScrollTrigger recalculating (and jumping) when mobile browser
  // chrome shows/hides during scroll.
  ScrollTrigger.config({ ignoreMobileResize: true })
  registered = true
}

/** True when the visitor asked the OS/browser for reduced motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export { gsap, ScrollTrigger, useGSAP }
