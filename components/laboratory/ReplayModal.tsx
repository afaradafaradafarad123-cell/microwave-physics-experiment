'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, AlertTriangle, History, Pause, Play, RotateCcw, Wifi, X } from 'lucide-react'
import { ActionButton } from '@/components/ui/action-button'
import { LiveLineChart } from '@/components/charts/LiveLineChart'
import { outputFromSavedScenario, scenarioPositionLabel } from '@/lib/scenario'
import { SIMULATION_LABEL, formatNumber } from '@/lib/simulation'
import type { SavedScenario } from '@/types/experiment'
import { cn } from '@/lib/utils'

const SPEEDS = [0.5, 1, 2] as const
const BASE_STEP_MS = 620

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
  } catch {
    return iso
  }
}

interface ReplayModalProps {
  scenario: SavedScenario
  onClose: () => void
  onRerun: (scenario: SavedScenario) => void
}

export function ReplayModal({ scenario, onClose, onRerun }: ReplayModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const output = useMemo(() => outputFromSavedScenario(scenario), [scenario])
  const length = output.samples.length

  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(1)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    if (!playing) return
    if (length === 0 || index >= length) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => {
      setIndex((value) => Math.min(length, value + 1))
    }, BASE_STEP_MS / speed)
    return () => window.clearTimeout(timer)
  }, [playing, index, length, speed])

  const current = index > 0 ? output.samples[index - 1] : null
  const throughputData = output.samples.slice(0, index).map((sample) => ({
    x: sample.second,
    y: Number(sample.throughput.toFixed(2)),
  }))
  const signalData = output.samples.slice(0, index).map((sample) => ({
    x: sample.second,
    y: Number(sample.rssi.toFixed(2)),
  }))

  const togglePlay = () => {
    if (length === 0) return
    if (index >= length) {
      setIndex(0)
      setPlaying(true)
      return
    }
    setPlaying((value) => !value)
  }

  const restart = () => {
    setIndex(0)
    setPlaying(length > 0)
  }

  const handleScrub = (value: number) => {
    setPlaying(false)
    setIndex(Math.min(length, Math.max(0, Math.round(value))))
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="replay-title"
      className="no-print fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-ink/80 p-2 backdrop-blur-sm sm:p-4"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="mx-auto my-2 w-full max-w-4xl rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl outline-none sm:my-6 sm:p-6"
      >
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-1.5">
              <History className="size-3.5" aria-hidden="true" />
              إعادة تشغيل تجربة محفوظة
            </p>
            <h2 id="replay-title" className="mt-1 truncate font-serif text-2xl font-bold text-foreground">
              {scenario.name}
            </h2>
            <p className="mono-num mt-1 text-[11px] text-muted-foreground">{formatDateTime(scenario.createdAt)}</p>
          </div>
          <ActionButton variant="outline" size="sm" onClick={onClose} aria-label="العودة إلى سجل التجارب">
            <X aria-hidden="true" />
            العودة إلى السجل
          </ActionButton>
        </header>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="mono-num rounded-full border border-border bg-background/60 px-2.5 py-1 text-foreground">
            d = {formatNumber(scenario.distance, 2)} m
          </span>
          <span
            className={cn(
              'rounded-full border px-2.5 py-1 font-medium',
              scenario.microwaveOn
                ? 'border-accent/50 bg-accent/10 text-foreground'
                : 'border-border bg-muted text-muted-foreground',
            )}
          >
            الميكروويف {scenario.microwaveOn ? 'ON' : 'OFF'}
          </span>
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-muted-foreground">
            {scenarioPositionLabel(scenario)}
          </span>
          <span className="mono-num rounded-full border border-border bg-background/60 px-2.5 py-1 text-muted-foreground">
            المدة {scenario.duration} s
          </span>
          <span className="mono-num rounded-full border border-border bg-background/60 px-2.5 py-1 text-muted-foreground">
            I = {formatNumber(scenario.interference, 3)}
          </span>
        </div>

        {length === 0 ? (
          <div className="mt-4 rounded-xl border border-gold/45 bg-gold/[0.07] p-4">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
              هذه تجربة محفوظة بنسخة قديمة بدون سلسلة زمنية (قراءات ثانية بثانية). لا يمكن إعادة تشغيل مخرجاتها الأصلية،
              ولا نولّد قيمًا بديلة ونعرضها كأنها التجربة نفسها.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              يمكنك بدء محاكاة جديدة بنفس الإعدادات (المسافة والميكروويف والموضع والمدة) — ستكون نتائجها قراءات جديدة
              موسومة بوضوح كمحاكاة توضيحية.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ActionButton
                size="sm"
                variant="accent"
                onClick={() => {
                  onRerun(scenario)
                  onClose()
                }}
              >
                <Play aria-hidden="true" />
                تشغيل محاكاة جديدة بنفس الإعدادات
              </ActionButton>
              <ActionButton size="sm" variant="outline" onClick={onClose}>
                العودة إلى السجل
              </ActionButton>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-primary/35 bg-primary/[0.05] p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Activity className="size-3.5 text-primary" aria-hidden="true" />
                  معدل النقل المحاكى عند الثانية {index || '—'}
                </p>
                <p className="mono-num mt-1 text-2xl font-bold text-primary">
                  {current ? formatNumber(current.throughput, 2) : '—'}
                  <span className="ms-1 text-xs font-normal text-muted-foreground">Mbit/s</span>
                </p>
              </div>
              <div className="rounded-xl border border-accent/40 bg-accent/[0.05] p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Wifi className="size-3.5 text-violet" aria-hidden="true" />
                  قوة الإشارة التقديرية عند الثانية {index || '—'}
                </p>
                <p className="mono-num mt-1 text-2xl font-bold text-foreground">
                  {current ? formatNumber(current.rssi, 1) : '—'}
                  <span className="ms-1 text-xs font-normal text-muted-foreground">dBm</span>
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background/40 p-3">
                <p className="text-[11px] text-muted-foreground">ملخص التجربة المحفوظة</p>
                <p className="mono-num mt-1 text-xs leading-relaxed text-foreground">
                  متوسط معدل النقل: {formatNumber(scenario.observedThroughput, 2)} Mbit/s
                  <br />
                  متوسط قوة الإشارة: {formatNumber(scenario.signalStats.avg ?? scenario.signalEstimate, 1)} dBm
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-border bg-background/40 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <ActionButton size="sm" variant="primary" onClick={togglePlay}>
                  {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                  {playing ? 'إيقاف مؤقت' : index >= length ? 'إعادة من البداية' : 'تشغيل'}
                </ActionButton>
                <ActionButton size="sm" variant="outline" onClick={restart}>
                  <RotateCcw aria-hidden="true" />
                  إعادة من البداية
                </ActionButton>
                <div
                  role="radiogroup"
                  aria-label="سرعة إعادة التشغيل"
                  className="flex items-center gap-0.5 rounded-xl border border-border bg-muted p-0.5"
                >
                  {SPEEDS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={speed === value}
                      onClick={() => setSpeed(value)}
                      className={cn(
                        'mono-num min-h-9 rounded-lg px-2.5 text-xs font-semibold transition-colors',
                        speed === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {value}×
                    </button>
                  ))}
                </div>
                <span className="mono-num ms-auto text-xs text-muted-foreground">
                  {index} / {length} s
                </span>
              </div>

              <div className="mt-3">
                <label htmlFor="replay-slider" className="sr-only">
                  الشريط الزمني لإعادة التشغيل
                </label>
                <input
                  id="replay-slider"
                  type="range"
                  min={0}
                  max={length}
                  step={1}
                  value={index}
                  onChange={(event) => handleScrub(Number(event.target.value))}
                  aria-valuetext={`الثانية ${index} من ${length}`}
                  className="h-11 w-full cursor-pointer"
                />
                <div className="mono-num flex justify-between text-[10px] text-muted-foreground" aria-hidden="true">
                  <span>0 s</span>
                  <span>{length} s</span>
                </div>
              </div>
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border bg-background/40 p-3.5">
                <h3 className="text-xs font-semibold text-primary">معدل النقل المحفوظ (Mbit/s)</h3>
                <div className="mt-2">
                  <LiveLineChart
                    data={throughputData}
                    unit="Mbit/s"
                    color="var(--chart-1)"
                    digits={2}
                    height={160}
                    ariaLabel={`إعادة تشغيل معدل النقل المحفوظ حتى الثانية ${index}`}
                    emptyNote="اضغط «تشغيل» لعرض القراءات المحفوظة ثانية بثانية."
                  />
                </div>
              </div>
              <div className="min-w-0 rounded-xl border border-border bg-background/40 p-3.5">
                <h3 className="text-xs font-semibold text-violet">قوة الإشارة التقديرية المحفوظة (dBm)</h3>
                <div className="mt-2">
                  <LiveLineChart
                    data={signalData}
                    unit="dBm"
                    color="var(--accent)"
                    digits={1}
                    height={160}
                    ariaLabel={`إعادة تشغيل قوة الإشارة التقديرية المحفوظة حتى الثانية ${index}`}
                    emptyNote="اضغط «تشغيل» لعرض القراءات المحفوظة ثانية بثانية."
                  />
                </div>
              </div>
            </div>

            <p className="mt-3 rounded-xl border border-gold/40 bg-gold/[0.06] px-3 py-2 text-[11px] leading-relaxed text-gold-strong">
              الإعادة تستخدم القيم المحفوظة نفسها دون توليد أي أرقام جديدة. قوة الإشارة المعروضة قيمة تقديرية من النموذج
              التعليمي وليست قراءة فعلية من كرت الشبكة. {scenario.label}
            </p>
          </>
        )}

        {length === 0 ? <p className="mt-3 text-[11px] text-gold-strong">{SIMULATION_LABEL}</p> : null}
      </div>
    </div>
  )
}
