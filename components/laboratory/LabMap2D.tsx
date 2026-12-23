'use client'

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { LocateFixed, Minus, Plus, RotateCcw } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { InterferenceHeatmap, HeatmapLegend } from './InterferenceHeatmap'
import {
  MAP_VIEW,
  MAP_ZOOM_MAX,
  MAP_ZOOM_MIN,
  clampZoom,
  clientToWorld,
  computeMapViewBox,
  worldToMap,
} from '@/lib/lab-map'
import {
  DEVICE_LABEL,
  HEATMAP_DISCLAIMER,
  POSITION_LABEL,
  formatNumber,
} from '@/lib/simulation'
import { cn } from '@/lib/utils'
import type { DeviceId, Vec2 } from '@/types/experiment'

interface LabMap2DProps {
  variant?: 'section' | 'stage'
  className?: string
}

const DRAG_THROTTLE_MS = 32
const HIT_RADIUS = 48
const MOBILE_DEFAULT_ZOOM = 1.35

const DEVICE_ORDER: DeviceId[] = ['microwave', 'router', 'laptop']

function defaultZoomForViewport(): number {
  if (typeof window === 'undefined') return 1
  return window.innerWidth < 640 ? MOBILE_DEFAULT_ZOOM : 1
}

const OVERLAY_BUTTON =
  'flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-35'

export function LabMap2D({ variant = 'section', className }: LabMap2DProps) {
  const {
    layout,
    config,
    metrics,
    setDevicePosition,
    resetLayout,
    isCustomLayout,
    positionLabel,
  } = useExperiment()

  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<{
    device: DeviceId
    pointerId: number
    offset: Vec2
    lastTime: number
    pending: Vec2 | null
  } | null>(null)
  const [dragging, setDragging] = useState<DeviceId | null>(null)
  const [zoom, setZoom] = useState(1)
  const [baseZoom, setBaseZoom] = useState(1)
  const [announcement, setAnnouncement] = useState('')
  const gridId = useId()

  useEffect(() => {
    const base = defaultZoomForViewport()
    setBaseZoom(base)
    if (base !== 1) setZoom((value) => (value === 1 ? base : value))
  }, [])

  const view = useMemo(() => computeMapViewBox(layout, zoom), [layout, zoom])

  const routerPx = worldToMap(layout.router)
  const laptopPx = worldToMap(layout.laptop)
  const microwavePx = worldToMap(layout.microwave)

  const path = useMemo(() => {
    const r = routerPx
    const l = laptopPx
    const dx = l.px - r.px
    const dy = l.py - r.py
    const length = Math.hypot(dx, dy) || 1
    const ux = dx / length
    const uy = dy / length
    const nx = -uy
    const ny = ux
    const upward = ny > 0 ? -1 : 1
    const meters = Math.floor(metrics.distance + 1e-6)
    const ticks: { key: number; ax: number; ay: number; bx: number; by: number; lx: number; ly: number; label: string | null }[] = []
    for (let i = 1; i < meters; i += 1) {
      const fraction = i / Math.max(metrics.distance, 1e-6)
      const px = r.px + dx * fraction
      const py = r.py + dy * fraction
      ticks.push({
        key: i,
        ax: px - nx * 8,
        ay: py - ny * 8,
        bx: px + nx * 8,
        by: py + ny * 8,
        lx: px + nx * upward * 22,
        ly: py + ny * upward * 22,
        label: i % 2 === 0 ? `${i} m` : null,
      })
    }
    return {
      ticks,
      chipX: (r.px + l.px) / 2 + nx * upward * 46,
      chipY: (r.py + l.py) / 2 + ny * upward * 46,
    }
  }, [routerPx, laptopPx, metrics.distance])

  const applyPointer = (event: ReactPointerEvent<SVGGElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return null
    const svg = svgRef.current
    if (!svg) return null
    const world = clientToWorld(svg, event.clientX, event.clientY)
    if (!world) return null
    return { x: world.x + drag.offset.x, z: world.z + drag.offset.z }
  }

  const handlePointerDown = (device: DeviceId) => (event: ReactPointerEvent<SVGGElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const svg = svgRef.current
    if (!svg) return
    event.stopPropagation()
    const world = clientToWorld(svg, event.clientX, event.clientY)
    if (!world) return
    const current = layout[device]
    dragRef.current = {
      device,
      pointerId: event.pointerId,
      offset: { x: current.x - world.x, z: current.z - world.z },
      lastTime: 0,
      pending: null,
    }
    setDragging(device)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is optional; dragging still works while the pointer stays on the element.
    }
  }

  const handlePointerMove = (event: ReactPointerEvent<SVGGElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const next = applyPointer(event)
    if (!next) return
    drag.pending = next
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (now - drag.lastTime >= DRAG_THROTTLE_MS) {
      drag.lastTime = now
      drag.pending = null
      setDevicePosition(drag.device, next)
    }
  }

  const handlePointerUp = (event: ReactPointerEvent<SVGGElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (drag.pending) {
      setDevicePosition(drag.device, drag.pending)
      const moved = drag.pending
      setAnnouncement(`${DEVICE_LABEL[drag.device]} انتقل إلى (${moved.x.toFixed(2)}، ${moved.z.toFixed(2)}) متر`)
    }
    dragRef.current = null
    setDragging(null)
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // ignore
    }
  }

  const nudge = (device: DeviceId, dx: number, dz: number) => {
    const current = layout[device]
    const next = { x: current.x + dx, z: current.z + dz }
    setDevicePosition(device, next)
    setAnnouncement(`${DEVICE_LABEL[device]} انتقل إلى (${next.x.toFixed(2)}، ${next.z.toFixed(2)}) متر`)
  }

  const handleKeyDown = (device: DeviceId) => (event: ReactKeyboardEvent<SVGGElement>) => {
    const step = event.shiftKey ? 0.5 : 0.25
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        nudge(device, step, 0)
        break
      case 'ArrowLeft':
        event.preventDefault()
        nudge(device, -step, 0)
        break
      case 'ArrowUp':
        event.preventDefault()
        nudge(device, 0, -step)
        break
      case 'ArrowDown':
        event.preventDefault()
        nudge(device, 0, step)
        break
      default:
        break
    }
  }

  const zoomIn = () => setZoom((value) => clampZoom(value * 1.25))
  const zoomOut = () => setZoom((value) => clampZoom(value / 1.25))
  const resetView = () => setZoom(baseZoom)

  const isStage = variant === 'stage'

  return (
    <div className={cn('flex w-full flex-col', isStage && 'h-full', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden border border-border bg-background/60',
          isStage ? 'h-full min-h-0 flex-1' : 'aspect-[3/2] rounded-2xl',
        )}
      >
        <InterferenceHeatmap layout={layout} microwaveOn={config.microwaveOn} view={view} />

        <svg
          ref={svgRef}
          viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full touch-none select-none"
          role="group"
          aria-label={`خريطة المختبر التفاعلية ثنائية الأبعاد: المسافة ${formatNumber(metrics.distance, 2)} متر، الميكروويف ${config.microwaveOn ? 'يعمل' : 'متوقف'}، الموضع: ${positionLabel}`}
        >
          <defs>
            <pattern id={gridId} width={MAP_VIEW.scale} height={MAP_VIEW.scale} patternUnits="userSpaceOnUse">
              <path
                d={`M ${MAP_VIEW.scale} 0 L 0 0 0 ${MAP_VIEW.scale}`}
                fill="none"
                stroke="var(--grid-line)"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>

          <rect
            x={0}
            y={0}
            width={MAP_VIEW.width}
            height={MAP_VIEW.height}
            fill={`url(#${gridId})`}
            className="pointer-events-none"
          />

          {/* Wi-Fi connection path */}
          <line
            x1={routerPx.px}
            y1={routerPx.py}
            x2={laptopPx.px}
            y2={laptopPx.py}
            stroke="var(--electric)"
            strokeWidth="2.6"
            strokeDasharray="9 7"
            opacity="0.85"
            className="pointer-events-none"
          />

          {/* Distance ticks along the path */}
          <g className="pointer-events-none">
            {path.ticks.map((tick) => (
              <g key={tick.key}>
                <line
                  x1={tick.ax}
                  y1={tick.ay}
                  x2={tick.bx}
                  y2={tick.by}
                  stroke="var(--gold)"
                  strokeWidth="1.6"
                  opacity="0.85"
                />
                {tick.label ? (
                  <text
                    x={tick.lx}
                    y={tick.ly}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--muted-foreground)"
                    className="mono-num"
                    style={{ paintOrder: 'stroke' }}
                    stroke="var(--background)"
                    strokeWidth="2.5"
                  >
                    {tick.label}
                  </text>
                ) : null}
              </g>
            ))}
          </g>

          {/* Microwave → laptop (r) and microwave → router (s) guides */}
          <g className="pointer-events-none">
            <line
              x1={microwavePx.px}
              y1={microwavePx.py}
              x2={laptopPx.px}
              y2={laptopPx.py}
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="3 4"
              opacity="0.45"
            />
            <line
              x1={microwavePx.px}
              y1={microwavePx.py}
              x2={routerPx.px}
              y2={routerPx.py}
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="3 4"
              opacity="0.3"
            />
            <text
              x={(microwavePx.px + laptopPx.px) / 2}
              y={(microwavePx.py + laptopPx.py) / 2 - 6}
              textAnchor="middle"
              fontSize="9.5"
              fill="var(--muted-foreground)"
              className="mono-num"
              style={{ paintOrder: 'stroke' }}
              stroke="var(--background)"
              strokeWidth="2.5"
            >
              {`r = ${formatNumber(metrics.geometry.r, 2)} m`}
            </text>
          </g>

          {/* Main distance chip */}
          <g transform={`translate(${path.chipX}, ${path.chipY})`} className="pointer-events-none">
            <rect x={-56} y={-14} width={112} height={28} rx={14} fill="var(--card)" stroke="var(--border)" />
            <text
              y={4.5}
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="var(--gold-strong)"
              className="mono-num"
            >
              {`d = ${formatNumber(metrics.distance, 2)} m`}
            </text>
          </g>

          {/* Devices */}
          {DEVICE_ORDER.map((device) => {
            const point = worldToMap(layout[device])
            const active = dragging === device
            const isMicrowave = device === 'microwave'
            const isOn = config.microwaveOn
            const position = layout[device]
            return (
              <g
                key={device}
                transform={`translate(${point.px}, ${point.py})`}
                role="button"
                tabIndex={0}
                aria-label={`${DEVICE_LABEL[device]} — الموضع (${position.x.toFixed(2)}، ${position.z.toFixed(2)}) متر. اسحب لتحريكه أو استخدم مفاتيح الأسهم.`}
                onPointerDown={handlePointerDown(device)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown(device)}
                className={cn(
                  'cursor-grab outline-none focus-visible:opacity-100',
                  active && 'cursor-grabbing',
                )}
              >
                <circle r={HIT_RADIUS} fill="transparent" />
                {active ? (
                  <circle r={HIT_RADIUS - 4} fill="none" stroke="var(--ring)" strokeWidth="2.5" strokeDasharray="6 5" />
                ) : null}

                {device === 'router' ? (
                  <g>
                    <rect x={-18} y={-11} width={36} height={22} rx={5} fill="var(--card)" stroke="var(--electric)" strokeWidth="2" />
                    <line x1={-9} y1={-11} x2={-11} y2={-21} stroke="var(--electric)" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1={0} y1={-11} x2={0} y2={-23} stroke="var(--electric)" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1={9} y1={-11} x2={11} y2={-21} stroke="var(--electric)" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx={-7} cy={4} r={1.9} fill="var(--electric)" />
                    <circle cx={0} cy={4} r={1.9} fill="var(--gold)" />
                    <circle cx={7} cy={4} r={1.9} fill="var(--electric)" />
                  </g>
                ) : null}

                {device === 'laptop' ? (
                  <g>
                    <rect x={-23} y={-16} width={46} height={32} rx={5} fill="var(--card)" stroke="var(--gold)" strokeWidth="2" />
                    <rect x={-16} y={-10} width={32} height={14} rx={2} fill="var(--screen, #04121f)" stroke="var(--gold)" strokeWidth="1.2" />
                    <rect x={-14} y={8} width={28} height={5} rx={2} fill="var(--muted)" />
                  </g>
                ) : null}

                {isMicrowave ? (
                  <g>
                    {isOn ? (
                      <g opacity="0.6">
                        <circle r={40} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="4 6" />
                        <circle r={60} fill="none" stroke="var(--accent)" strokeWidth="1.3" strokeDasharray="4 8" opacity="0.6" />
                      </g>
                    ) : null}
                    <rect x={-22} y={-15} width={44} height={30} rx={5} fill="var(--card)" stroke="var(--accent)" strokeWidth="2" />
                    <rect x={-18} y={-11} width={26} height={22} rx={3} fill="none" stroke="var(--accent)" strokeWidth="1.3" opacity="0.9" />
                    <circle cx={13} cy={-6} r={2.3} fill={isOn ? 'var(--gold)' : 'var(--muted)'} />
                    <rect x={8} y={-1} width={11} height={4} rx={1.5} fill="var(--muted)" />
                    <rect x={8} y={5} width={11} height={4} rx={1.5} fill="var(--muted)" />
                  </g>
                ) : null}

                <text
                  y={device === 'router' ? -30 : 30}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={600}
                  fill="var(--foreground)"
                  style={{ paintOrder: 'stroke' }}
                  stroke="var(--background)"
                  strokeWidth="3"
                >
                  {isMicrowave
                    ? `${DEVICE_LABEL.microwave} · ${isOn ? 'ON' : 'OFF'}`
                    : DEVICE_LABEL[device]}
                </text>
              </g>
            )
          })}
        </svg>

        {/* State chip */}
        <div className={cn('pointer-events-none absolute left-2 top-2 z-10 max-w-[65%] flex-wrap gap-1.5', isStage ? 'hidden' : 'flex')}>
          <span
            className={cn(
              'rounded-full border px-2.5 py-1 text-[10.5px] font-medium backdrop-blur-sm',
              config.microwaveOn
                ? 'border-accent/55 bg-background/85 text-foreground'
                : 'border-border bg-background/85 text-muted-foreground',
            )}
          >
            {config.microwaveOn ? 'الميكروويف ON' : 'الميكروويف OFF — لا تداخل'}
          </span>
          {isCustomLayout ? (
            <span className="rounded-full border border-gold/55 bg-background/85 px-2.5 py-1 text-[10.5px] font-medium text-gold-strong backdrop-blur-sm">
              موضع مخصص
            </span>
          ) : null}
        </div>

        {/* Map controls */}
        <div className="pointer-events-auto absolute bottom-2 left-2 z-10 flex items-center gap-0.5 rounded-xl border border-border bg-background/90 p-1 backdrop-blur-sm">
          <button type="button" onClick={zoomIn} disabled={zoom >= MAP_ZOOM_MAX} aria-label="تكبير الخريطة" title="تكبير" className={OVERLAY_BUTTON}>
            <Plus className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={zoomOut} disabled={zoom <= MAP_ZOOM_MIN} aria-label="تصغير الخريطة" title="تصغير" className={OVERLAY_BUTTON}>
            <Minus className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetView}
            disabled={Math.abs(zoom - baseZoom) < 0.01}
            aria-label="إعادة تعيين تكبير الخريطة"
            title="إعادة تعيين التكبير"
            className={OVERLAY_BUTTON}
          >
            <RotateCcw className="size-[18px]" aria-hidden="true" />
          </button>
          <span className="mx-0.5 h-6 w-px bg-border" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              resetLayout()
              setZoom(baseZoom)
              setAnnouncement('تمت إعادة الأجهزة إلى التهيئة القياسية.')
            }}
            aria-label="إعادة تعيين مواضع الأجهزة إلى التهيئة القياسية"
            title="إعادة تعيين المواضع"
            className={OVERLAY_BUTTON}
          >
            <LocateFixed className="size-[18px]" aria-hidden="true" />
          </button>
        </div>

        {isStage ? (
          <HeatmapLegend className="pointer-events-none absolute bottom-16 left-2 z-10 w-40 sm:w-48" />
        ) : null}

        {isStage ? (
          <span className="mono-num pointer-events-none absolute bottom-3 right-3 z-10 hidden rounded-full border border-border bg-background/85 px-2.5 py-1 text-[10.5px] text-muted-foreground backdrop-blur-sm sm:inline-flex">
            {`${Math.round(zoom * 100)}%`}
          </span>
        ) : null}

        <div aria-live="polite" className="sr-only">
          {announcement}
        </div>
      </div>

      {!isStage ? (
        <div className="mt-3 grid gap-3 rounded-2xl border border-border bg-card/70 p-3 sm:grid-cols-[minmax(0,1fr)_15rem] sm:items-start sm:p-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="rounded-full border border-border bg-background/70 px-2.5 py-1 font-semibold text-foreground">
                الموضع: {positionLabel}
              </span>
              <span className="mono-num rounded-full border border-border bg-background/70 px-2.5 py-1 text-foreground">
                d = {formatNumber(metrics.distance, 2)} m
              </span>
              <span className="mono-num rounded-full border border-border bg-background/70 px-2.5 py-1 text-muted-foreground">
                r = {formatNumber(metrics.geometry.r, 2)} m
              </span>
              <span className="mono-num rounded-full border border-border bg-background/70 px-2.5 py-1 text-muted-foreground">
                s = {formatNumber(metrics.geometry.s, 2)} m
              </span>
              <span className="mono-num rounded-full border border-border bg-background/70 px-2.5 py-1 text-muted-foreground">
                p = {formatNumber(metrics.geometry.p, 2)} m
              </span>
              <span className="mono-num rounded-full border border-border bg-background/70 px-2.5 py-1 text-muted-foreground">
                {`تكبير ${Math.round(zoom * 100)}%`}
              </span>
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
              اسحب أي جهاز لتحريكه (يعمل باللمس)، أو ركّز عليه بلوحة المفاتيح واستخدم الأسهم (Shift لخطوة أكبر). كل
              المسافات تُحسب من إحداثيات الأجهزة الفعلية، وأي تغيير هنا يظهر فورًا في المختبر ثلاثي الأبعاد والعكس.
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-gold-strong">{HEATMAP_DISCLAIMER}</p>
            {isCustomLayout ? (
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                تهيئة مخصصة: اختيار موضع قياسي من لوحة التحكم ({POSITION_LABEL[config.position]}) يعيد ترتيب الأجهزة إلى
                التهيئة القياسية.
              </p>
            ) : null}
          </div>
          <HeatmapLegend className="bg-background/70" />
        </div>
      ) : null}
    </div>
  )
}
