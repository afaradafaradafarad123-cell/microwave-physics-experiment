'use client'

import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

function isEligible(element: Element): boolean {
  return !element.closest('[role="dialog"]')
}

/**
 * Site-wide GSAP ScrollTrigger engine.
 * Markup stays visible in the server HTML; motion is applied only after hydration
 * and only when the visitor allows motion. Every animation lives inside a GSAP
 * context, so it is reverted automatically on unmount.
 */
export function ScrollFX() {
  useGSAP(() => {
    const root = document.querySelector('main#main')
    if (!root) return

    const mm = gsap.matchMedia()

    const select = <T extends Element>(selector: string) =>
      gsap.utils
        .toArray<T>(selector, root)
        .filter(isEligible)

    const wordBlocks = select<HTMLElement>('[data-reveal="words"]')
    const upBlocks = select<HTMLElement>('[data-reveal="up"]')
    const groups = select<HTMLElement>('[data-reveal="group"]')
    const paragraphGroups = select<HTMLElement>('[data-reveal="paragraphs"]')

    // Desktop: scrub-linked word reveals and longer, calmer entrances.
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      wordBlocks.forEach((block) => {
        const words = gsap.utils.toArray<HTMLElement>('[data-word]', block)
        if (!words.length) return
        gsap.fromTo(
          words,
          { opacity: 0.16, y: 10 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            duration: 0.5,
            stagger: 0.14,
            scrollTrigger: {
              trigger: block,
              start: 'top 86%',
              end: 'bottom 62%',
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      upBlocks.forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 88%', toggleActions: 'play none none reverse' },
          },
        )
      })

      groups.forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>('[data-reveal-item]', group)
        const targets = items.length ? items : (Array.from(group.children).filter((child) => child instanceof HTMLElement) as HTMLElement[])
        if (!targets.length) return
        gsap.fromTo(
          targets,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            stagger: 0.085,
            scrollTrigger: { trigger: group, start: 'top 84%', toggleActions: 'play none none reverse' },
          },
        )
      })

      paragraphGroups.forEach((group) => {
        const paragraphs = gsap.utils.toArray<HTMLElement>('[data-reveal-para]', group)
        if (!paragraphs.length) return
        gsap.fromTo(
          paragraphs,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            stagger: 0.14,
            scrollTrigger: { trigger: group, start: 'top 85%', toggleActions: 'play none none reverse' },
          },
        )
      })
    })

    // Mobile: short, cheap reveals without scrubbing or long staggers.
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      wordBlocks.forEach((block) => {
        const words = gsap.utils.toArray<HTMLElement>('[data-word]', block)
        if (!words.length) return
        gsap.fromTo(
          words,
          { opacity: 0.24, y: 7 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
            stagger: 0.012,
            scrollTrigger: { trigger: block, start: 'top 88%', toggleActions: 'play none none reverse' },
          },
        )
      })

      upBlocks.forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 90%', toggleActions: 'play none none reverse' },
          },
        )
      })

      groups.forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>('[data-reveal-item]', group)
        const targets = items.length ? items : (Array.from(group.children).filter((child) => child instanceof HTMLElement) as HTMLElement[])
        if (!targets.length) return
        gsap.fromTo(
          targets,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
            stagger: 0.05,
            scrollTrigger: { trigger: group, start: 'top 88%', toggleActions: 'play none none reverse' },
          },
        )
      })

      paragraphGroups.forEach((group) => {
        const paragraphs = gsap.utils.toArray<HTMLElement>('[data-reveal-para]', group)
        if (!paragraphs.length) return
        gsap.fromTo(
          paragraphs,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
            stagger: 0.08,
            scrollTrigger: { trigger: group, start: 'top 88%', toggleActions: 'play none none reverse' },
          },
        )
      })
    })

    // Shared: highlight the card or step that currently occupies the reading
    // line. Also motion-gated: with reduced motion nothing changes on scroll.
    // (No pinning is used anywhere, on any screen size.)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      select<HTMLElement>('[data-active-list]').forEach((list) => {
        const items = Array.from(list.children).filter((child): child is HTMLElement => child instanceof HTMLElement)
        items.forEach((item) => {
          ScrollTrigger.create({
            trigger: item,
            start: 'top 56%',
            end: 'bottom 44%',
            onToggle: (self) => item.toggleAttribute('data-active', self.isActive),
            onRefresh: (self) => item.toggleAttribute('data-active', self.isActive),
          })
        })
      })
    })

    // Keep trigger positions accurate when fonts load or dynamic lab content resizes.
    let refreshTimer = 0
    let lastHeight = document.body.scrollHeight

    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => {
        const height = document.body.scrollHeight
        if (Math.abs(height - lastHeight) < 24) return
        lastHeight = height
        ScrollTrigger.refresh()
      }, 320)
    }

    const resizeObserver = new ResizeObserver(scheduleRefresh)
    resizeObserver.observe(root)

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh())
    }
    window.addEventListener('load', scheduleRefresh)

    return () => {
      window.clearTimeout(refreshTimer)
      window.removeEventListener('load', scheduleRefresh)
      resizeObserver.disconnect()
      // Kill every matchMedia context (and its ScrollTriggers) explicitly;
      // useGSAP's context revert handles the rest. Inline opacity/transform
      // set by tweens is reverted, so content returns to its visible state.
      mm.revert()
    }
  }, [])

  return null
}
