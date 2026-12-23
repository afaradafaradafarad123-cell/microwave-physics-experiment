'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeftRight,
  Columns2,
  FlaskConical,
  History,
  Play,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { ChartTooltip } from '@/components/charts/ChartTooltip'
import { outputFromSavedScenario, scenarioPositionLabel } from '@/lib/scenario'
import {
  DISTANCE_MAX,
  DISTANCE_MIN,
  DISTANCE_STEP,
  DURATION_OPTIONS,
  POSITION_LABEL,
  POSITION_OPTIONS,
  SIMULATION_LABEL,
  SIGNAL_MODEL_LABEL,
  SIGNAL_SOURCE_LABEL,
  WIFI_FREQUENCY_GHZ,
  defaultLayout,
  formatNumber,
} from '@/lib/simulation'
import { simulateScenarioOutput } from '@/lib/scenario'
import type { ExperimentConfig, ScenarioOutput } from '@/types/experiment'
import { cn } from '@/lib/utils'

type SideKey = 'A' | 'B'

const DEFAULT_A: ExperimentConfig = { distance: 3, microwaveOn: true, position: 'beside-router', duration: 5 }
const DEFAULT_B: ExperimentConfig = { distance: 3, microwaveOn: false, position: 'beside-router', duration: 5 }

const SIDE_THEME: Record<SideKey, { badge: string; border: string; text: string; chart: string }> = {
  A: { badge: 'bg-primary text-primary-foreground', border: 'border-primary/35', text: 'text-primary', chart: 'var(--chart-1)' },
  B: { badge: 'bg-accent text-accent-foreground', border: 'border-accent/40', text: 'text-violet', chart: 'var(--accent)' },
}

const SOURCE_LABEL: Record<ScenarioOutput['source'], string> = {
  simulated: 'نتيجة محاكاة جديدة',
  saved: 'من تجربة محفوظة',
  live: 'من التجربة الحالية',
}

function outputThroughput(output: ScenarioOutput): number {
  return output.throughputStats.avg ?? output.metrics.throughput
}

function outputSignal(output: ScenarioOutput): number {
  return output.signalStats.avg ?? output.signalEstimate
}

function sidePositionLabel(output: ScenarioOutput): string {
  return scenarioPositionLabel({
    layout: output.layout,
    distance: output.config.distance,
    position: output.config.position,
  })
}

function DualLineChart({
  data,
  unit,
  digits,
  ariaLabel,
}: {
  data: { x: number; a: number | null; b: number | null }[]
  unit: string
  digits: number
  ariaLabel: string
}) {
  if (data.length === 0) {
    return <p className="flex h-[190px] items-center justify-center text-xs text-muted-foreground">لا توجد قراءات زمنية.</p>
  }
  return (
    <div dir="ltr" className="h-[190px] w-full" role="img" aria-label={ariaLabel}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 460, height: 190 }}>
        <LineChart data={data} margin={{ top: 8, right: 10, left: -14, bottom: 2 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
          <XAxis
            dataKey="x"
            type="number"
            domain={[1, 'dataMax']}
            allowDecimals={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
            tickMargin={4}
          />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
            width={46}
            tickFormatter={(value: number) => formatNumber(value, digits > 1 ? 0 : 1)}
          />
          <Tooltip content={<ChartTooltip unit={unit} labelSuffix=" s" digits={digits} />} cursor={{ stroke: 'var(--border)' }} />
          <Line
            type="monotone"
            dataKey="a"
            name="السيناريو A"
            stroke="var(--chart-1)"
            strokeWidth={2.4}
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="b"
            name="السيناريو B"
            stroke="var(--accent)"
            strokeWidth={2.4}
            strokeDasharray="6 4"
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

interface SideControlsProps {
  side: SideKey
  config: ExperimentConfig
  output: ScenarioOutput | null
  onChange: (patch: Partial<ExperimentConfig>) => void
  onRun: () => void
  onLoadSaved: (id: string) => void
  savedOptions: { id: string; label: string }[]
}

function SideControls({ side, config, output, onChange, onRun, onLoadSaved, savedOptions }: SideControlsProps) {
  const theme = SIDE_THEME[side]
  const distanceId = `ab-${side}-distance`
  const stateId = `ab-${side}-microwave`
  const positionId = `ab-${side}-position`
  const durationId = `ab-${side}-duration`
  const savedId = `ab-${side}-saved`

  return (
    <article className={cn('min-w-0 rounded-2xl border bg-card p-4', theme.border)} aria-labelledby={`ab-${side}-title`}>
      <header className="flex items-center justify-between gap-2">
        <h3 id={`ab-${side}-title`} className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
          <span className={cn('flex size-8 items-center justify-center rounded-xl text-sm font-bold', theme.badge)}>
            {side}
          </span>
          السيناريو {side}
        </h3>
        <span className="text-[11px] text-muted-foreground">{WIFI_FREQUENCY_GHZ.toFixed(1)} GHz</span>
      </header>

      <div className="mt-4 space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={distanceId} className="text-xs font-medium text-foreground">
              المسافة بين الراوتر واللابتوب
            </label>
            <output htmlFor={distanceId} className="mono-num rounded-lg bg-muted px-2 py-0.5 text-sm font-semibold text-primary">
              {formatNumber(config.distance, 1)} m
            </output>
          </div>
          <input
            id={distanceId}
            type="range"
            min={DISTANCE_MIN}
            max={DISTANCE_MAX}
            step={DISTANCE_STEP}
            value={config.distance}
            onChange={(event) => onChange({ distance: Number(event.target.value) })}
            aria-valuetext={`${formatNumber(config.distance, 1)} مترًا`}
            className="mt-1 h-11 w-full cursor-pointer"
          />
          <div className="mono-num flex justify-between text-[10px] text-muted-foreground" aria-hidden="true">
            <span>1 m</span>
            <span>10 m</span>
          </div>
        </div>

        <div>
          <div id={stateId} className="text-xs font-medium text-foreground">
            حالة الميكروويف
          </div>
          <div role="radiogroup" aria-labelledby={stateId} className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-muted p-1">
            {[
              { value: false, label: 'OFF — متوقف' },
              { value: true, label: 'ON — يعمل' },
            ].map((option) => {
              const active = config.microwaveOn === option.value
              return (
                <button
                  key={option.label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange({ microwaveOn: option.value })}
                  className={cn(
                    'min-h-10 rounded-lg px-2 text-xs font-semibold transition-colors',
                    active
                      ? option.value
                        ? 'bg-accent text-accent-foreground shadow-sm'
                        : 'bg-card text-foreground shadow-sm ring-1 ring-border'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div id={positionId} className="text-xs font-medium text-foreground">
            موضع الميكروويف
          </div>
          <div role="radiogroup" aria-labelledby={positionId} className="mt-1.5 grid grid-cols-2 gap-1.5">
            {POSITION_OPTIONS.map((option) => {
              const active = config.position === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange({ position: option.value })}
                  className={cn(
                    'min-h-10 rounded-xl border px-2 py-1 text-[11.5px] leading-tight transition-colors',
                    active
                      ? 'border-accent/70 bg-accent/10 font-medium text-foreground'
                      : 'border-border bg-background/30 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {POSITION_LABEL[option.value]}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div id={durationId} className="text-xs font-medium text-foreground">
            مدة التجربة
          </div>
          <div role="radiogroup" aria-labelledby={durationId} className="mt-1.5 grid grid-cols-3 gap-1.5">
            {DURATION_OPTIONS.map((value) => {
              const active = config.duration === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange({ duration: value })}
                  className={cn(
                    'mono-num min-h-10 rounded-xl border text-xs font-semibold transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background/30 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {value} s
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label htmlFor={savedId} className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <History className="size-3.5 text-gold-strong" aria-hidden="true" />
            أو استخدم نتيجة تجربة محفوظة
          </label>
          <select
            id={savedId}
            value=""
            onChange={(event) => {
              if (event.target.value) onLoadSaved(event.target.value)
            }}
            disabled={savedOptions.length === 0}
            className="field-select mt-1.5 min-h-11 text-sm disabled:opacity-50"
          >
            <option value="">
              {savedOptions.length === 0 ? 'لا توجد تجارب محفوظة بعد' : 'اختر تجربة محفوظة من السجل…'}
            </option>
            {savedOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t border-border pt-4">
          <ActionButton onClick={onRun} variant="primary" size="md" className="w-full">
            <Play aria-hidden="true" />
            تشغيل السيناريو {side}
          </ActionButton>
          <div aria-live="polite" className="mt-2 min-h-10 text-[11px] leading-relaxed">
            {output ? (
              <div className="rounded-xl border border-border bg-background/50 p-2.5">
                <p className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
                  <FlaskConical className="size-3.5 text-gold-strong" aria-hidden="true" />
                  {output.source === 'saved' ? `نتيجة محفوظة: ${output.name}` : `تم توليد نتائج السيناريو ${side}`}
                  <span className="rounded-full border border-border bg-muted px-1.5 py-0 text-[10px] font-normal text-muted-foreground">
                    {SOURCE_LABEL[output.source]}
                  </span>
                </p>
                <p className="mono-num mt-1 text-muted-foreground">
                  متوسط معدل النقل: <span className="font-semibold text-primary">{formatNumber(outputThroughput(output), 2)}</span> Mbit/s · متوسط قوة الإشارة التقديرية:{' '}
                  <span className="font-semibold text-foreground">{formatNumber(outputSignal(output), 1)}</span> dBm
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {output.config.microwaveOn ? 'ON' : 'OFF'} · {sidePositionLabel(output)} ·{' '}
                  {formatNumber(output.metrics.distance, 2)} m · {output.config.duration} s
                </p>
                {output.source === 'saved' && output.legacy ? (
                  <p className="mt-1 text-gold-strong">
                    تجربة قديمة بدون سلسلة زمنية محفوظة: تُستخدم قيمها المحفوظة (المتوسط والتقدير) في المقارنة دون مخطط
                    زمني.
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border px-2.5 py-2 text-muted-foreground">
                لم يُشغَّل هذا السيناريو بعد. اضغط «تشغيل السيناريو {side}» لتوليد مخرجاته من النموذج الرياضي، أو اختر
                تجربة محفوظة.
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export function ComparisonLab() {
  const { history, comparisonSeed, clearComparisonSeed } = useExperiment()
  const [configA, setConfigA] = useState<ExperimentConfig>(DEFAULT_A)
  const [configB, setConfigB] = useState<ExperimentConfig>(DEFAULT_B)
  const [outputA, setOutputA] = useState<ScenarioOutput | null>(null)
  const [outputB, setOutputB] = useState<ScenarioOutput | null>(null)
  const [compared, setCompared] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const savedOptions = useMemo(
    () =>
      history.map((item) => ({
        id: item.id,
        label: `${item.name} — ${formatNumber(item.distance, 1)} m · ${item.microwaveOn ? 'ON' : 'OFF'} · ${scenarioPositionLabel(item)}`,
      })),
    [history],
  )

  const updateSide = (side: SideKey, patch: Partial<ExperimentConfig>) => {
    if (side === 'A') {
      setConfigA((previous) => ({ ...previous, ...patch }))
      setOutputA(null)
    } else {
      setConfigB((previous) => ({ ...previous, ...patch }))
      setOutputB(null)
    }
    setCompared(false)
    setMessage(null)
  }

  const runSide = (side: SideKey) => {
    const config = side === 'A' ? configA : configB
    const layout = defaultLayout(config.distance, config.position)
    const output = simulateScenarioOutput(config, layout, `السيناريو ${side}`, { source: 'simulated' })
    if (side === 'A') setOutputA(output)
    else setOutputB(output)
    setCompared(false)
    setMessage(`تم توليد نتائج السيناريو ${side} من النموذج الرياضي (${config.duration} ثانية محاكاة).`)
  }

  const loadSaved = (side: SideKey, id: string) => {
    const item = history.find((entry) => entry.id === id)
    if (!item) return
    const output = outputFromSavedScenario(item)
    if (side === 'A') {
      setConfigA({ ...output.config })
      setOutputA(output)
    } else {
      setConfigB({ ...output.config })
      setOutputB(output)
    }
    setCompared(false)
    setMessage(`تم تحميل «${item.name}» في السيناريو ${side} من سجل التجارب المحفوظة.`)
  }

  useEffect(() => {
    if (!comparisonSeed) return
    const output = comparisonSeed.output
    setConfigA({ ...output.config })
    setOutputA(output)
    setCompared(false)
    setMessage('تم تحميل نتيجة التجربة الحالية في السيناريو A. جهّز السيناريو B ثم اضغط «قارن التجربتين».')
    clearComparisonSeed()
    window.setTimeout(() => {
      document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 140)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comparisonSeed])

  const canCompare = Boolean(outputA && outputB)

  const comparison = useMemo(() => {
    if (!compared || !outputA || !outputB) return null
    const tA = outputThroughput(outputA)
    const tB = outputThroughput(outputB)
    const sA = outputSignal(outputA)
    const sB = outputSignal(outputB)
    const changePct = tA !== 0 ? ((tB - tA) / tA) * 100 : 0
    const signalDiff = sB - sA
    const maxLength = Math.max(outputA.samples.length, outputB.samples.length)
    const throughputSeries = Array.from({ length: maxLength }, (_, index) => ({
      x: index + 1,
      a: outputA.samples[index] ? Number(outputA.samples[index].throughput.toFixed(2)) : null,
      b: outputB.samples[index] ? Number(outputB.samples[index].throughput.toFixed(2)) : null,
    }))
    const signalSeries = Array.from({ length: maxLength }, (_, index) => ({
      x: index + 1,
      a: outputA.samples[index] ? Number(outputA.samples[index].rssi.toFixed(2)) : null,
      b: outputB.samples[index] ? Number(outputB.samples[index].rssi.toFixed(2)) : null,
    }))
    return { tA, tB, sA, sB, changePct, signalDiff, throughputSeries, signalSeries }
  }, [compared, outputA, outputB])

  const rows =
    comparison && outputA && outputB
      ? [
          { label: 'معدل نقل البيانات (Mbit/s)', a: formatNumber(comparison.tA, 2), b: formatNumber(comparison.tB, 2) },
          { label: 'قوة إشارة Wi-Fi التقديرية (dBm)', a: formatNumber(comparison.sA, 1), b: formatNumber(comparison.sB, 1) },
          {
            label: 'نسبة التغير في معدل النقل (B مقارنةً بـ A)',
            a: '—',
            b: `${comparison.changePct >= 0 ? '+' : '−'}${formatNumber(Math.abs(comparison.changePct), 1)}%`,
          },
          {
            label: 'فرق قوة الإشارة التقديرية (B − A)',
            a: '—',
            b: `${comparison.signalDiff >= 0 ? '+' : '−'}${formatNumber(Math.abs(comparison.signalDiff), 1)} dBm`,
          },
          {
            label: 'معامل التداخل التقديري I',
            a: formatNumber(outputA.metrics.interference, 3),
            b: formatNumber(outputB.metrics.interference, 3),
          },
          { label: 'مدة التجربة (s)', a: String(outputA.config.duration), b: String(outputB.config.duration) },
          {
            label: 'المسافة بين الراوتر واللابتوب (m)',
            a: formatNumber(outputA.metrics.distance, 2),
            b: formatNumber(outputB.metrics.distance, 2),
          },
          { label: 'حالة الميكروويف', a: outputA.config.microwaveOn ? 'ON' : 'OFF', b: outputB.config.microwaveOn ? 'ON' : 'OFF' },
          { label: 'موضع الميكروويف', a: sidePositionLabel(outputA), b: sidePositionLabel(outputB) },
        ]
      : []

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="comparison-lab-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="comparison-lab-title" className="font-serif text-xl font-bold text-foreground">
            مختبر المقارنة A / B
          </h3>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            اضبط كل سيناريو بشكل مستقل: المسافة، حالة الميكروويف، موضعه، ومدة التجربة. لكل سيناريو مخرجاته الخاصة
            المحفوظة، والمقارنة تُبنى عليها فقط دون خلط أي بيانات بين تجربتين.
          </p>
        </div>
        <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[11px] font-medium text-gold-strong">
          {SIMULATION_LABEL}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SideControls
          side="A"
          config={configA}
          output={outputA}
          onChange={(patch) => updateSide('A', patch)}
          onRun={() => runSide('A')}
          onLoadSaved={(id) => loadSaved('A', id)}
          savedOptions={savedOptions}
        />
        <SideControls
          side="B"
          config={configB}
          output={outputB}
          onChange={(patch) => updateSide('B', patch)}
          onRun={() => runSide('B')}
          onLoadSaved={(id) => loadSaved('B', id)}
          savedOptions={savedOptions}
        />
      </div>

      <div className="mt-5 flex flex-col items-center gap-2">
        <ActionButton
          variant="accent"
          size="md"
          onClick={() => {
            if (!canCompare) return
            setCompared(true)
            setMessage(null)
            window.setTimeout(() => {
              document.getElementById('ab-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }, 60)
          }}
          disabled={!canCompare}
          aria-describedby="compare-hint"
        >
          <Columns2 aria-hidden="true" />
          قارن التجربتين
        </ActionButton>
        <p id="compare-hint" className="text-center text-[11px] leading-relaxed text-muted-foreground">
          {canCompare
            ? 'المقارنة ستُبنى على مخرجات السيناريوين المحفوظة أعلاه فقط.'
            : 'شغّل السيناريو A والسيناريو B أولًا (أو اختر تجربة محفوظة لكل جانب) لتفعيل المقارنة.'}
        </p>
        <div aria-live="polite" className="min-h-5 text-center">
          {message ? <p className="text-xs text-muted-foreground">{message}</p> : null}
        </div>
      </div>

      {comparison && outputA && outputB ? (
        <div id="ab-results" className="mt-5 scroll-mt-24 rounded-2xl border border-border bg-background/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
              <ArrowLeftRight className="size-4.5 text-accent" aria-hidden="true" />
              نتيجة المقارنة بين السيناريو A والسيناريو B
            </h4>
            <span className="text-[11px] text-muted-foreground">تُستخدم المخرجات المحفوظة لكل جانب كما هي</span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {([
              { side: 'A' as SideKey, output: outputA, t: comparison.tA, s: comparison.sA },
              { side: 'B' as SideKey, output: outputB, t: comparison.tB, s: comparison.sB },
            ]).map((item) => (
              <article key={item.side} className={cn('rounded-xl border p-3.5', SIDE_THEME[item.side].border)}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h5 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span className={cn('flex size-6 items-center justify-center rounded-lg text-xs font-bold', SIDE_THEME[item.side].badge)}>
                      {item.side}
                    </span>
                    السيناريو {item.side}
                  </h5>
                  <span className="rounded-full border border-border bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground">
                    {SOURCE_LABEL[item.output.source]}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[10.5px] text-muted-foreground">معدل نقل البيانات (متوسط)</p>
                    <p className="mono-num mt-0.5 text-xl font-bold text-primary">
                      {formatNumber(item.t, 2)} <span className="text-[11px] font-normal text-muted-foreground">Mbit/s</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-muted-foreground">قوة إشارة Wi-Fi (تقديرية)</p>
                    <p className="mono-num mt-0.5 text-xl font-bold text-foreground">
                      {formatNumber(item.s, 1)} <span className="text-[11px] font-normal text-muted-foreground">dBm</span>
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  {item.output.config.microwaveOn ? 'ON' : 'OFF'} · {sidePositionLabel(item.output)} ·{' '}
                  {formatNumber(item.output.metrics.distance, 2)} m · I = {formatNumber(item.output.metrics.interference, 3)} ·{' '}
                  {item.output.config.duration} s
                </p>
              </article>
            ))}
          </div>

          <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[420px] border-collapse text-xs sm:text-sm">
              <caption className="sr-only">جدول المقارنة بين السيناريو A والسيناريو B</caption>
              <thead>
                <tr className="bg-muted/60 text-[11px] text-muted-foreground">
                  <th scope="col" className="px-3 py-2 text-center font-medium">السيناريو A</th>
                  <th scope="col" className="px-3 py-2 text-center font-medium">المقارنة</th>
                  <th scope="col" className="px-3 py-2 text-center font-medium">السيناريو B</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-t border-border">
                    <td className="mono-num px-3 py-2 text-center font-semibold text-foreground">{row.a}</td>
                    <th scope="row" className="px-3 py-2 text-center font-normal text-muted-foreground">{row.label}</th>
                    <td className="mono-num px-3 py-2 text-center font-semibold text-foreground">{row.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h5 className="text-xs font-semibold text-foreground">مخطط معدل النقل (Mbit/s)</h5>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground" aria-hidden="true">
                  <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 rounded bg-chart-1" /> A</span>
                  <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 rounded border-t-2 border-dashed border-accent" /> B</span>
                </div>
              </div>
              <div className="mt-2">
                <DualLineChart
                  data={comparison.throughputSeries}
                  unit="Mbit/s"
                  digits={2}
                  ariaLabel={`مقارنة معدل النقل المحاكى بين السيناريو A بمتوسط ${formatNumber(comparison.tA, 2)} والسيناريو B بمتوسط ${formatNumber(comparison.tB, 2)} Mbit/s`}
                />
              </div>
            </div>
            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h5 className="text-xs font-semibold text-foreground">مخطط قوة الإشارة التقديرية (dBm)</h5>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground" aria-hidden="true">
                  <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 rounded bg-chart-1" /> A</span>
                  <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 rounded border-t-2 border-dashed border-accent" /> B</span>
                </div>
              </div>
              <div className="mt-2">
                <DualLineChart
                  data={comparison.signalSeries}
                  unit="dBm"
                  digits={1}
                  ariaLabel={`مقارنة قوة الإشارة التقديرية بين السيناريو A بمتوسط ${formatNumber(comparison.sA, 1)} والسيناريو B بمتوسط ${formatNumber(comparison.sB, 1)} dBm`}
                />
              </div>
            </div>
          </div>

          <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-gold/45 bg-gold/[0.07] px-3 py-2 text-[11px] leading-relaxed text-gold-strong">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              المقارنة بين نتائج محاكاة توضيحية فقط، وليست قياسات حقيقية. قيم dBm تقديرية من النموذج التعليمي — {SIGNAL_SOURCE_LABEL}{' '}
              {SIGNAL_MODEL_LABEL}. {SIMULATION_LABEL}
            </span>
          </p>
        </div>
      ) : null}
    </section>
  )
}
