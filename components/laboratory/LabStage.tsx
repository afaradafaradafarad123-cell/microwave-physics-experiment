'use client'

import { Component, useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import {
  Box,
  Camera,
  Eye,
  EyeOff,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { LabMap2D } from './LabMap2D'
import type { LabelElementMap, LabelTone, OverlayLabel } from '@/components/3d/labels'
import { LAB_FULLSCREEN_EVENT, LAB_PRESET_EVENT, type LabPresetDetail } from '@/lib/lab-events'
import { QUALITY_STORAGE_KEY, loadPreference, savePreference } from '@/lib/storage'
import { formatNumber } from '@/lib/simulation'
import { cn } from '@/lib/utils'
import type { CameraPreset, QualityProfile, StageView } from '@/types/experiment'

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

const QUALITY_OPTIONS: { value: QualityProfile; label: string }[] = [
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

/** Suggests Low on small screens / mobile or low-memory devices; Balanced otherwise. */
function suggestLowQuality(): boolean {
  const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number }
  const memory = navigatorWithMemory.deviceMemory ?? 4
  const cores = navigator.hardwareConcurrency ?? 4
  const smallScreen = window.innerWidth < 640
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  return smallScreen || mobileUa || memory <= 2 || cores <= 2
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

  const [view, setView] = useState<StageView>('3d')
  const [preset, setPreset] = useState<CameraPreset>('overview')
  const [presetNonce, setPresetNonce] = useState(0)
  const [showLabels, setShowLabels] = useState(true)
  const [quality, setQuality] = useState<QualityProfile>('balanced')
  const [lowSuggested, setLowSuggested] = useState(false)
  const [webgl, setWebgl] = useState<'checking' | 'ok' | 'missing'>('checking')
  const [sceneFailed, setSceneFailed] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [inView, setInView] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<number | null>(null)

  const resolvedQuality: QualityProfile = quality
  const force2d = webgl === 'missing' || sceneFailed
  const effectiveView: StageView = force2d ? '2d' : view
  const is3d = effectiveView === '3d'

  const labels = useMemo<OverlayLabel[]>(() => {
    if (!showLabels) return []
    const { geometry } = metrics
    const { router, laptop, microwave } = geometry
    const d = metrics.distance
    const dx = laptop.x - router.x
    const dz = laptop.z - router.z
    const length = Math.hypot(dx, dz) || 1
    const nx = -dz / length
    const nz = dx / length
    const upward = nz > 0 ? -1 : 1

    const list: OverlayLabel[] = [
      { id: 'router', text: 'الراوتر · Router', position: [router.x, 0.48, router.z], tone: 'blue' },
      { id: 'laptop', text: 'اللابتوب · Laptop', position: [laptop.x, 0.44, laptop.z], tone: 'gold' },
      {
        id: 'microwave',
        text: config.microwaveOn ? 'الميكروويف · ON 2.45 GHz' : 'الميكروويف · OFF',
        position: [microwave.x, 0.92, microwave.z],
        tone: 'violet',
      },
      {
        id: 'distance',
        text: `d = ${formatNumber(d, 2)} m`,
        position: [(router.x + laptop.x) / 2 + nx * upward * 0.72, 0.36, (router.z + laptop.z) / 2 + nz * upward * 0.72],
        tone: 'gold',
        emphasis: true,
      },
    ]
    if (resolvedQuality !== 'low') {
      const step = d > 6 ? 2 : 1
      for (let value = step; value <= d + 0.001; value += step) {
        if (Math.abs(value - d) < 0.75) continue
        const fraction = value / d
        list.push({
          id: `tick-${value}`,
          text: `${value} m`,
          position: [router.x + dx * fraction, 0.08, router.z + dz * fraction],
          tone: 'gold',
          emphasis: true,
        })
      }
    }
    return list
  }, [showLabels, config.microwaveOn, metrics, resolvedQuality])

  useEffect(() => {
    const saved = loadPreference(QUALITY_STORAGE_KEY, ['low', 'balanced', 'high'] as const)
    if (saved) {
      setQuality(saved)
    } else if (suggestLowQuality()) {
      setQuality('low')
      setLowSuggested(true)
    }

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

  // The scroll story above the lab requests camera presets as it advances.
  // Manual camera buttons keep working at any time; the tour never locks input.
  useEffect(() => {
    const onPreset = (event: Event) => {
      const next = (event as CustomEvent<LabPresetDetail>).detail?.preset
      if (!next || webgl === 'missing' || sceneFailed) return
      setPreset(next)
      setPresetNonce((value) => value + 1)
    }
    window.addEventListener(LAB_PRESET_EVENT, onPreset)
    return () => window.removeEventListener(LAB_PRESET_EVENT, onPreset)
  }, [webgl, sceneFailed])

  const resetCamera = () => setPresetNonce((value) => value + 1)

  const changeQuality = (next: QualityProfile) => {
    setQuality(next)
    setLowSuggested(false)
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

  const active = inView && pageVisible && webgl === 'ok' && !sceneFailed && is3d

  const statusChip = (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mono-num rounded-full border border-border bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur-sm">
        {`d = ${formatNumber(metrics.distance, 2)} m`}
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

  const viewSwitch = (
    <div
      role="group"
      aria-label="تبديل طريقة العرض بين المشهد ثلاثي الأبعاد والخريطة ثنائية الأبعاد"
      className="flex items-center gap-0.5 rounded-xl border border-border bg-background/88 p-0.5 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={() => setView('3d')}
        aria-pressed={effectiveView === '3d'}
        disabled={force2d}
        title={force2d ? 'WebGL غير متاح على هذا الجهاز — العرض ثنائي الأبعاد' : 'المشهد ثلاثي الأبعاد'}
        className={cn(
          'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium transition-colors sm:text-xs',
          effectiveView === '3d'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground disabled:opacity-40',
        )}
      >
        <Box className="size-3.5" aria-hidden="true" />
        3D
      </button>
      <button
        type="button"
        onClick={() => setView('2d')}
        aria-pressed={effectiveView === '2d'}
        className={cn(
          'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium transition-colors sm:text-xs',
          effectiveView === '2d'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <MapIcon className="size-3.5" aria-hidden="true" />
        خريطة 2D
      </button>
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

  const fullscreenOnly = (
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
          isFullscreen
            ? 'min-h-0 flex-1'
            : is3d
              ? 'h-[min(56vh,400px)] min-h-[290px] sm:h-[420px] lg:h-[460px] xl:h-[490px]'
              : 'h-[min(68vh,430px)] min-h-[350px] sm:h-[420px] lg:h-[460px] xl:h-[490px]',
        )}
      >
        {is3d ? (
          webgl === 'ok' ? (
            <SceneBoundary onError={() => setSceneFailed(true)} fallback={null}>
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
          )
        ) : (
          <div className="absolute inset-0">
            <LabMap2D variant="stage" className="h-full" />
          </div>
        )}

        {is3d && webgl === 'ok' && !sceneFailed ? (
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

        {is3d && webgl === 'ok' && !sceneFailed && !sceneReady ? (
          <div className="pointer-events-none absolute inset-0">
            <SceneLoading />
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            {statusChip}
            {viewSwitch}
          </div>
          <div className="pointer-events-auto">{is3d ? topControls : fullscreenOnly}</div>
        </div>

        {is3d ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-background/90 via-background/50 to-transparent p-2 pt-8 sm:p-3 sm:pt-10">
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
              <div className="flex shrink-0 flex-col items-end gap-1">
                <div
                  role="group"
                  aria-label="جودة العرض ثلاثي الأبعاد"
                  className="flex items-center gap-0.5 rounded-xl border border-border bg-background/85 p-0.5 backdrop-blur-sm"
                >
                  <span className="px-1.5 text-[11px] text-muted-foreground" aria-hidden="true">
                    الجودة:
                  </span>
                  {QUALITY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => changeQuality(option.value)}
                      aria-pressed={quality === option.value}
                      aria-label={`جودة ${option.label}`}
                      className={cn(
                        'min-h-9 rounded-lg px-2 text-[11px] font-medium transition-colors sm:px-2.5 sm:text-xs',
                        quality === option.value
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {lowSuggested ? (
                  <span className="rounded-lg bg-background/85 px-2 py-0.5 text-[10px] text-muted-foreground backdrop-blur-sm">
                    اقتُرحت الجودة المنخفضة لشاشتك/جهازك — يمكنك تغييرها
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {is3d ? (
          <div className="pointer-events-none absolute bottom-16 left-1/2 hidden -translate-x-1/2 lg:block">
            <span className="rounded-full border border-border bg-background/75 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-sm">
              اسحب للتدوير · عجلة الفأرة للتقريب · زر الفأرة الأيمن للتحريك · اسحب الأجهزة لتحريكها
            </span>
          </div>
        ) : null}

        <div aria-live="polite" className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2">
          {notice ? (
            <span className="block rounded-xl border border-border bg-popover px-3 py-2 text-center text-xs text-popover-foreground shadow-lg">
              {notice}
            </span>
          ) : null}
        </div>

        {force2d ? (
          <p className="pointer-events-none absolute inset-x-3 top-14 z-10 mx-auto max-w-md rounded-xl border border-border bg-background/90 px-3 py-2 text-center text-[11px] leading-relaxed text-muted-foreground backdrop-blur-sm">
            {sceneFailed
              ? 'تعذّر تشغيل المشهد ثلاثي الأبعاد على هذا الجهاز، وتم التحويل إلى الخريطة التفاعلية ثنائية الأبعاد. جميع الحسابات والرسوم تعمل بشكل كامل.'
              : 'WebGL غير متاح على هذا المتصفح، لذلك يُعرض المختبر بخريطة تفاعلية ثنائية الأبعاد. جميع الحسابات والرسوم تعمل بشكل كامل.'}
          </p>
        ) : null}
      </div>
    </div>
  )
}
