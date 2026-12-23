'use client'

import { Component, useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import {
  Camera,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { LabFallback } from '@/components/3d/LabFallback'
import type { LabelElementMap, LabelTone, OverlayLabel } from '@/components/3d/labels'
import { LAB_FULLSCREEN_EVENT } from '@/lib/lab-events'
import { QUALITY_STORAGE_KEY, loadPreference, savePreference } from '@/lib/storage'
import { formatNumber } from '@/lib/simulation'
import { cn } from '@/lib/utils'
import type { CameraPreset, QualityProfile } from '@/types/experiment'

const LabScene = dynamic(() => import('@/components/3d/LabScene'), {
  ssr: false,
  loading: () => <SceneLoading />,
})

const PRESETS: { value: CameraPreset; label: string }[] = [
  { value: 'overview', label: 'نظرة عامة' },
  { value: 'router', label: 'الراوتر' },
  { value: 'laptop', label: 'اللابتوب' },
  { value: 'microwave', label: 'الميكروويف' },
  { value: 'top', label: 'من الأعلى' },
]

const QUALITY_OPTIONS: { value: 'auto' | QualityProfile; label: string }[] = [
  { value: 'auto', label: 'جودة تلقائية' },
  { value: 'low', label: 'منخفضة' },
  { value: 'balanced', label: 'متوازنة' },
  { value: 'high', label: 'عالية' },
]

const LABEL_TONE: Record<LabelTone, string> = {
  blue: 'border-electric/50 text-foreground',
  gold: 'border-gold/60 text-foreground',
  violet: 'border-accent/50 text-foreground',
}

function SceneLoading() {
  return (
    <div className="sci-grid absolute inset-0 flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <RefreshCw className="size-5 animate-spin text-primary" aria-hidden="true" />
        جارٍ تجهيز المختبر ثلاثي الأبعاد...
      </div>
    </div>
  )
}

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function detectQuality(): QualityProfile {
  const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number }
  const memory = navigatorWithMemory.deviceMemory ?? 4
  const cores = navigator.hardwareConcurrency ?? 4
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches
  if (memory <= 2 || cores <= 2) return 'low'
  if (coarsePointer || memory <= 4) return 'balanced'
  return 'high'
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

export function LabStage() {
  const { config, metrics } = useExperiment()
  const shellRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const captureRef = useRef<(() => string | null) | null>(null)
  const labelElsRef = useRef<LabelElementMap>(new Map())

  const [preset, setPreset] = useState<CameraPreset>('overview')
  const [presetNonce, setPresetNonce] = useState(0)
  const [showLabels, setShowLabels] = useState(true)
  const [qualityPref, setQualityPref] = useState<'auto' | QualityProfile>('auto')
  const [detectedQuality, setDetectedQuality] = useState<QualityProfile>('balanced')
  const [webgl, setWebgl] = useState<'checking' | 'ok' | 'missing'>('checking')
  const [sceneFailed, setSceneFailed] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [inView, setInView] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<number | null>(null)

  const resolvedQuality: QualityProfile = qualityPref === 'auto' ? detectedQuality : qualityPref

  const labels = useMemo<OverlayLabel[]>(() => {
    if (!showLabels) return []
    const distance = config.distance
    const { microwave } = metrics.geometry
    const list: OverlayLabel[] = [
      { id: 'router', text: 'الراوتر · Router', position: [0, 0.48, 0], tone: 'blue' },
      { id: 'laptop', text: 'اللابتوب · Laptop', position: [distance, 0.44, 0], tone: 'gold' },
      {
        id: 'microwave',
        text: config.microwaveOn ? 'الميكروويف · ON 2.45 GHz' : 'الميكروويف · OFF',
        position: [microwave.x, 0.92, microwave.z],
        tone: 'violet',
      },
      {
        id: 'distance',
        text: `d = ${formatNumber(distance, 1)} m`,
        position: [distance / 2, 0.36, -0.62],
        tone: 'gold',
        emphasis: true,
      },
    ]
    if (resolvedQuality !== 'low') {
      const step = distance > 6 ? 2 : 1
      for (let value = step; value <= distance + 0.001; value += step) {
        if (Math.abs(value - distance) < 0.75) continue
        list.push({
          id: `tick-${value}`,
          text: `${value} m`,
          position: [value, 0.08, -0.74],
          tone: 'gold',
          emphasis: true,
        })
      }
    }
    return list
  }, [showLabels, config.distance, config.microwaveOn, metrics.geometry, resolvedQuality])

  useEffect(() => {
    setDetectedQuality(detectQuality())
    const saved = loadPreference(QUALITY_STORAGE_KEY, ['auto', 'low', 'balanced', 'high'] as const)
    if (saved) setQualityPref(saved)

    const hasWebGL = detectWebGL()
    setWebgl(hasWebGL ? 'ok' : 'missing')
    if (!window.matchMedia('(pointer: coarse)').matches) setShowLabels(true)
  }, [])

  useEffect(() => {
    const node = stageRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold: 0.05 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden)
    const onFullscreen = () => setIsFullscreen(document.fullscreenElement === shellRef.current)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onFullscreen)
    }
  }, [])

  const showNotice = useCallback((message: string) => {
    setNotice(message)
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4200)
  }, [])

  useEffect(() => {
    return () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
    }
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const element = shellRef.current
    if (!element) return
    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen()
      } else if (element.requestFullscreen) {
        await element.requestFullscreen()
      } else {
        showNotice('ملء الشاشة غير مدعوم في هذا المتصفح.')
      }
    } catch {
      showNotice('تعذّر تفعيل ملء الشاشة في هذا المتصفح.')
    }
  }, [showNotice])

  useEffect(() => {
    const onToggle = () => {
      void toggleFullscreen()
    }
    window.addEventListener(LAB_FULLSCREEN_EVENT, onToggle)
    return () => window.removeEventListener(LAB_FULLSCREEN_EVENT, onToggle)
  }, [toggleFullscreen])

  const selectPreset = (next: CameraPreset) => {
    setPreset(next)
    setPresetNonce((value) => value + 1)
  }

  const resetCamera = () => setPresetNonce((value) => value + 1)

  const changeQuality = (value: string) => {
    const next = value as 'auto' | QualityProfile
    setQualityPref(next)
    savePreference(QUALITY_STORAGE_KEY, next)
  }

  const captureScene = () => {
    const data = captureRef.current?.()
    if (!data) {
      showNotice('التقاط صورة المشهد غير متاح في هذا المتصفح.')
      return
    }
    const link = document.createElement('a')
    link.href = data
    link.download = `wifi-lab-scene-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
    showNotice('تم حفظ صورة توضيحية للمشهد — ليست قياسًا علميًا.')
  }

  const active = inView && pageVisible && webgl === 'ok' && !sceneFailed
  const useFallback = webgl === 'missing' || sceneFailed
  const fallbackNode = (
    <LabFallback
      reason={
        sceneFailed
          ? 'تعذّر تشغيل المشهد ثلاثي الأبعاد على هذا الجهاز، وتم التحويل إلى العرض ثنائي الأبعاد. جميع الحسابات والرسوم تعمل بشكل كامل.'
          : undefined
      }
    />
  )

  const statusChip = (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mono-num rounded-full border border-border bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur-sm">
        {`d = ${formatNumber(config.distance, 1)} m`}
      </span>
      <span className="hidden rounded-full border border-border bg-background/85 px-2.5 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur-sm sm:inline-flex">
        2.4 GHz
      </span>
      <span
        className={cn(
          'hidden rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm sm:inline-flex',
          config.microwaveOn
            ? 'border-accent/60 bg-accent/15 text-foreground'
            : 'border-border bg-background/85 text-muted-foreground',
        )}
      >
        {config.microwaveOn ? 'الميكروويف ON' : 'الميكروويف OFF'}
      </span>
    </div>
  )

  const topControls = (
    <div className="flex items-center gap-1.5">
      <ActionButton
        variant="outline"
        size="icon"
        onClick={() => setShowLabels((value) => !value)}
        aria-label={showLabels ? 'إخفاء بطاقات الأجهزة' : 'إظهار بطاقات الأجهزة'}
        aria-pressed={showLabels}
        title={showLabels ? 'إخفاء البطاقات' : 'إظهار البطاقات'}
        className="bg-background/85 backdrop-blur-sm"
      >
        {showLabels ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
      </ActionButton>
      <ActionButton
        variant="outline"
        size="icon"
        onClick={resetCamera}
        aria-label="إعادة تعيين الكاميرا"
        title="إعادة تعيين الكاميرا"
        className="bg-background/85 backdrop-blur-sm"
      >
        <RotateCcw aria-hidden="true" />
      </ActionButton>
      <ActionButton
        variant="outline"
        size="icon"
        onClick={captureScene}
        disabled={useFallback}
        aria-label="التقاط صورة توضيحية للمشهد"
        title="التقاط صورة للمشهد"
        className="bg-background/85 backdrop-blur-sm"
      >
        <Camera aria-hidden="true" />
      </ActionButton>
      <ActionButton
        variant="outline"
        size="icon"
        onClick={() => void toggleFullscreen()}
        aria-label={isFullscreen ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}
        title={isFullscreen ? 'الخروج من ملء الشاشة (Esc)' : 'ملء الشاشة (F)'}
        className="bg-background/85 backdrop-blur-sm"
      >
        {isFullscreen ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
      </ActionButton>
    </div>
  )

  return (
    <div
      ref={shellRef}
      className={cn(
        'lab-shell panel overflow-hidden',
        isFullscreen && 'flex h-screen w-screen flex-col rounded-none border-0 bg-background p-2 sm:p-3',
      )}
    >
      <div
        id="lab-stage"
        ref={stageRef}
        className={cn(
          'relative w-full overflow-hidden bg-background',
          isFullscreen ? 'min-h-0 flex-1' : 'h-[min(56vh,400px)] min-h-[290px] sm:h-[420px] lg:h-[460px] xl:h-[490px]',
        )}
      >
        {useFallback ? (
          fallbackNode
        ) : webgl === 'ok' ? (
          <SceneBoundary onError={() => setSceneFailed(true)} fallback={fallbackNode}>
            <LabScene
              quality={resolvedQuality}
              preset={preset}
              presetNonce={presetNonce}
              active={active}
              labels={labels}
              labelElsRef={labelElsRef}
              captureRef={captureRef as MutableRefObject<(() => string | null) | null>}
              onReady={() => setSceneReady(true)}
            />
          </SceneBoundary>
        ) : (
          <SceneLoading />
        )}

        {webgl === 'ok' && !sceneFailed ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {labels.map((label) => (
              <div
                key={label.id}
                ref={(element) => {
                  if (element) labelElsRef.current.set(label.id, element)
                  else labelElsRef.current.delete(label.id)
                }}
                style={{ opacity: 0 }}
                dir={label.emphasis ? 'ltr' : 'rtl'}
                className={cn(
                  'absolute top-0 left-0 whitespace-nowrap rounded-full border bg-background/90 px-2.5 py-0.5 text-[11px] font-medium shadow-sm backdrop-blur-sm transition-opacity duration-200',
                  label.emphasis && 'mono-num text-xs font-semibold',
                  LABEL_TONE[label.tone ?? 'blue'],
                )}
              >
                {label.text}
              </div>
            ))}
          </div>
        ) : null}

        {webgl === 'ok' && !sceneFailed && !sceneReady ? (
          <div className="pointer-events-none absolute inset-0">
            <SceneLoading />
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
          <div className="pointer-events-auto flex items-center gap-1.5">{statusChip}</div>
          <div className="pointer-events-auto">{topControls}</div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent p-2 pt-8 sm:p-3 sm:pt-10">
          <div className="pointer-events-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1.5">
            <div className="flex min-w-0 flex-wrap gap-1.5" role="group" aria-label="زوايا الكاميرا">
              {PRESETS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => selectPreset(item.value)}
                  aria-pressed={preset === item.value}
                  className={cn(
                    'min-h-10 shrink-0 rounded-xl border px-2.5 text-xs font-medium transition-colors sm:px-3 sm:text-[13px]',
                    preset === item.value
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-background/85 text-muted-foreground backdrop-blur-sm hover:text-foreground',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <label htmlFor="quality-select" className="text-[11px] text-muted-foreground">
                جودة العرض
              </label>
              <select
                id="quality-select"
                value={qualityPref}
                onChange={(event) => changeQuality(event.target.value)}
                className="min-h-10 rounded-xl border border-border bg-background/85 px-2 text-xs text-foreground backdrop-blur-sm"
              >
                {QUALITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-16 left-1/2 hidden -translate-x-1/2 lg:block">
          <span className="rounded-full border border-border bg-background/75 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-sm">
            اسحب للتدوير · عجلة الفأرة للتقريب · زر الفأرة الأيمن للتحريك
          </span>
        </div>

        <div aria-live="polite" className="pointer-events-none absolute left-1/2 top-16 z-20 -translate-x-1/2">
          {notice ? (
            <span className="block rounded-xl border border-border bg-popover px-3 py-2 text-center text-xs text-popover-foreground shadow-lg">
              {notice}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
