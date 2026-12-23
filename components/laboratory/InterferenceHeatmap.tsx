'use client'

import { useEffect, useRef } from 'react'
import type { LabLayout } from '@/types/experiment'
import { MAP_VIEW, mapToWorld, type MapViewBox } from '@/lib/lab-map'
import { interferenceFieldAt } from '@/lib/simulation'
import { useTheme } from '@/components/providers/ThemeProvider'
import { cn } from '@/lib/utils'

const CELL = 12

const RAMP = {
  light: { low: [118, 87, 197], high: [180, 35, 24] },
  dark: { low: [164, 139, 234], high: [249, 112, 102] },
} as const

interface InterferenceHeatmapProps {
  layout: LabLayout
  microwaveOn: boolean
  view: MapViewBox
}

/**
 * Canvas rendering of the illustrative interference field. The field is the
 * same educational kernel used by the main simulation (interferenceFieldAt),
 * drawn only for the visible part of the zoomed map.
 */
export function InterferenceHeatmap({ layout, microwaveOn, view }: InterferenceHeatmapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let frame = 0

    const render = () => {
      frame = 0
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const cssW = canvas.clientWidth
      const cssH = canvas.clientHeight
      if (cssW === 0 || cssH === 0) return

      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const pixelW = Math.round(cssW * dpr)
      const pixelH = Math.round(cssH * dpr)
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW
        canvas.height = pixelH
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, pixelW, pixelH)
      if (!microwaveOn) return

      const fit = Math.min(cssW / MAP_VIEW.width, cssH / MAP_VIEW.height)
      const offsetX = (cssW - MAP_VIEW.width * fit) / 2
      const offsetY = (cssH - MAP_VIEW.height * fit) / 2
      const scale = fit * view.zoom * dpr
      ctx.setTransform(
        scale,
        0,
        0,
        scale,
        (offsetX - view.x * fit * view.zoom) * dpr,
        (offsetY - view.y * fit * view.zoom) * dpr,
      )

      const palette = RAMP[theme]
      const startX = Math.max(0, Math.floor(view.x / CELL) * CELL)
      const startY = Math.max(0, Math.floor(view.y / CELL) * CELL)
      const endX = Math.min(MAP_VIEW.width, view.x + view.width)
      const endY = Math.min(MAP_VIEW.height, view.y + view.height)

      for (let px = startX; px < endX; px += CELL) {
        for (let py = startY; py < endY; py += CELL) {
          const world = mapToWorld(px + CELL / 2, py + CELL / 2)
          const value = interferenceFieldAt(layout, world.x, world.z, true)
          if (value < 0.015) continue
          const t = Math.pow(value, 0.85)
          const r = Math.round(palette.low[0] + (palette.high[0] - palette.low[0]) * t)
          const g = Math.round(palette.low[1] + (palette.high[1] - palette.low[1]) * t)
          const b = Math.round(palette.low[2] + (palette.high[2] - palette.low[2]) * t)
          const alpha = Math.min(0.88, 0.05 + value * 0.85)
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
          ctx.fillRect(px - 0.4, py - 0.4, CELL + 0.8, CELL + 0.8)
        }
      }
    }

    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(render)
    }

    schedule()

    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(schedule)
      observer.observe(canvas)
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [layout, microwaveOn, view, theme])

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}

export function HeatmapLegend({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-background/88 px-2.5 py-2 text-[10px] leading-tight backdrop-blur-sm',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 text-muted-foreground">
        <span className="font-medium text-foreground">شدة التداخل التعليمية</span>
        <span className="mono-num">0 → 1</span>
      </div>
      <div
        className="mt-1.5 h-2 w-full rounded-full border border-border/60"
        style={{ background: 'linear-gradient(to right, var(--accent), var(--destructive))' }}
        aria-hidden="true"
      />
      <div className="mt-1 flex items-center justify-between gap-2 text-muted-foreground">
        <span>مرتفعة</span>
        <span>منخفضة</span>
      </div>
    </div>
  )
}
