'use client'

import { useEffect, useRef, useState } from 'react'
import { Activity, Wifi } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { LiveLineChart } from '@/components/charts/LiveLineChart'
import { InfoTip } from '@/components/ui/info-tip'
import {
  SIGNAL_LEVELS,
  SIGNAL_MODEL,
  SIGNAL_MODEL_LABEL,
  SIGNAL_SOURCE_LABEL,
  formatNumber,
  microwaveThroughput,
  signalLevel,
  type SignalLevelKey,
} from '@/lib/simulation'
import { cn } from '@/lib/utils'

const STAT_EMPTY = '—'

/**
 * Smoothly tweens a displayed number toward its new value (display only —
 * the underlying simulation values are untouched). Snaps instantly under
 * prefers-reduced-motion. Tabular numerals + a fixed ch min-width prevent
 * layout shift; screen readers get the exact current value, not the tween.
 */
export function AnimatedNumber({
  value,
  digits = 1,
  minWidthCh,
  className,
}: {
  value: number
  digits?: number
  minWidthCh?: number
  className?: string
}) {
  const [display, setDisplay] = useState(value)
  const displayRef = useRef(value)
  const frameRef = useRef<number | null>(null)

  useEffect(() => {
    const from = displayRef.current
    if (from === value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      displayRef.current = value
      setDisplay(value)
      return
    }
    const duration = 450
    let start: number | null = null
    const tick = (now: number) => {
      if (start === null) start = now
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = from + (value - from) * eased
      displayRef.current = next
      setDisplay(next)
      frameRef.current = t < 1 ? requestAnimationFrame(tick) : null
    }
    frameRef.current = requestAnimationFrame(tick)
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    }
  }, [value])

  return (
    <span
      dir="ltr"
      className={cn('mono-num inline-block text-end tabular-nums', className)}
      style={minWidthCh ? { minWidth: `${minWidthCh}ch` } : undefined}
    >
      <span aria-hidden="true">{formatNumber(display, digits)}</span>
      <span className="sr-only">{formatNumber(value, digits)}</span>
    </span>
  )
}

const LEVEL_BAR: Record<SignalLevelKey, string> = {
  excellent: 'bg-primary',
  good: 'bg-primary',
  fair: 'bg-gold',
  weak: 'bg-gold',
  poor: 'bg-destructive',
}

const LEVEL_TEXT: Record<SignalLevelKey, string> = {
  excellent: 'text-primary',
  good: 'text-primary',
  fair: 'text-gold-strong',
  weak: 'text-gold-strong',
  poor: 'text-destructive',
}

function StatCell({
  label,
  value,
  unit,
  numericValue,
  digits = 1,
}: {
  label: string
  value: string
  unit?: string
  numericValue?: number
  digits?: number
}) {
  return (
    <div className="rounded-lg border border-border bg-background/50 px-2 py-1.5">
      <dt className="text-[10.5px] leading-tight text-muted-foreground">{label}</dt>
      <dd className="mono-num mt-0.5 text-sm font-semibold text-foreground">
        {numericValue !== undefined ? (
          <AnimatedNumber value={numericValue} digits={digits} minWidthCh={digits + 4} />
        ) : (
          value
        )}
        {unit && value !== STAT_EMPTY ? (
          <span className="ms-0.5 text-[10px] font-normal text-muted-foreground">{unit}</span>
        ) : null}
      </dd>
    </div>
  )
}

function formatStat(value: number | null, digits: number): string {
  return value === null ? STAT_EMPTY : formatNumber(value, digits)
}

export function LiveMonitors() {
  const {
    config,
    metrics,
    status,
    samples,
    liveSignal,
    liveSignalFading,
    liveThroughput,
    throughputStats,
    signalStats,
  } = useExperiment()

  const levelKey = signalLevel(liveSignal)
  const level = SIGNAL_LEVELS[levelKey]
  const { signal } = metrics
  const active = status === 'running' || status === 'paused' || status === 'done'

  const signalData = samples.map((sample) => ({ x: sample.second, y: Number(sample.rssi.toFixed(2)) }))
  const throughputData = samples.map((sample) => ({ x: sample.second, y: Number(sample.throughput.toFixed(2)) }))

  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-2">
      {/* Live Wi-Fi signal-strength monitor (estimated, dBm) */}
      <section
        className="min-w-0 rounded-2xl border border-accent/35 bg-accent/[0.05] p-3.5 sm:p-4"
        aria-labelledby="live-signal-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-violet">
              <Wifi className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h4 id="live-signal-title" className="text-sm font-semibold text-foreground">
                مراقبة قوة إشارة Wi-Fi
              </h4>
              <p className="text-[11px] text-muted-foreground">{SIGNAL_MODEL_LABEL}</p>
            </div>
          </div>
          <InfoTip label="شرح قوة إشارة Wi-Fi بوحدة dBm">
            قوة الإشارة المستقبلة تُقاس بوحدة dBm (ديسبل-ميلي واط). القيم الأقرب إلى الصفر أقوى. هنا القيمة تقديرية من
            النموذج التعليمي المستقل: RSSI_est = RSSI_ref − 10·n·log10(d/d_ref) − Interference_loss، ولا تُشتق من معدل
            النقل Mbit/s ولا تُقرأ من كرت الشبكة.
          </InfoTip>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber
                value={liveSignal}
                digits={1}
                minWidthCh={6}
                className={cn('text-[2.6rem] leading-none font-bold sm:text-5xl', LEVEL_TEXT[levelKey])}
              />
              <span className="mono-num text-base font-semibold text-muted-foreground">dBm</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {active ? 'قراءة لحظية تقديرية' : 'قيمة تقديرية عند الإعدادات الحالية'} · {SIGNAL_SOURCE_LABEL}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => {
                const filled = index < level.bars
                return (
                  <span
                    key={index}
                    className={cn(
                      'w-1.5 rounded-full transition-colors',
                      index === 0 ? 'h-2.5' : index === 1 ? 'h-3.5' : index === 2 ? 'h-4.5' : index === 3 ? 'h-5.5' : 'h-6.5',
                      filled ? LEVEL_BAR[levelKey] : 'bg-muted',
                    )}
                  />
                )
              })}
            </div>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-[11px] font-semibold',
                LEVEL_TEXT[levelKey],
              )}
            >
              <Wifi className="size-3.5" aria-hidden="true" />
              المستوى المقدر: {level.label}
            </span>
          </div>
        </div>

        <p className="mono-num mt-3 overflow-x-auto rounded-lg border border-border bg-background/60 px-2.5 py-1.5 text-[10.5px] whitespace-nowrap text-muted-foreground">
          {`RSSI_est = ${signal.referenceDbm} − ${formatNumber(signal.pathLossDb, 2)} − ${formatNumber(signal.interferenceLossDb, 2)} = ${formatNumber(signal.estimateDbm, 1)} dBm`}
          {active ? ` · تذبذب الانتشار ${liveSignalFading >= 0 ? '+' : '−'}${formatNumber(Math.abs(liveSignalFading), 2)} dB` : ''}
        </p>

        <div className="mt-3">
          <LiveLineChart
            data={signalData}
            unit="dBm"
            color="var(--accent)"
            digits={1}
            height={160}
            ariaLabel={
              signalData.length > 0
                ? `منحنى قوة الإشارة التقديرية بوحدة dBm خلال التجربة: القيمة الحالية ${formatNumber(liveSignal, 1)} dBm`
                : 'لا توجد قراءات لقوة الإشارة بعد'
            }
            emptyNote="شغّل التجربة لعرض منحنى قوة الإشارة التقديرية لحظيًا. القيم تقديرية من النموذج التعليمي."
          />
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          <StatCell label="الحالية (تقديرية)" value={formatNumber(liveSignal, 1)} unit="dBm" numericValue={liveSignal} digits={1} />
          <StatCell label="الدنيا" value={formatStat(signalStats.min, 1)} unit="dBm" />
          <StatCell label="القصوى" value={formatStat(signalStats.max, 1)} unit="dBm" />
          <StatCell label="المتوسط" value={formatStat(signalStats.avg, 1)} unit="dBm" />
          <StatCell label="النهائية" value={formatStat(signalStats.final, 1)} unit="dBm" />
        </dl>

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
          معاملات النموذج افتراضية للتعليم فقط: RSSI_ref = {SIGNAL_MODEL.referenceDbm} dBm عند{' '}
          {SIGNAL_MODEL.referenceDistance} m · n = {SIGNAL_MODEL.pathLossExponent} · خسارة تداخل قصوى{' '}
          {SIGNAL_MODEL.interferenceLossDb} dB · تذبذب انتشار توضيحي حتى ±{SIGNAL_MODEL.fadingMaxDb} dB. ليست معايرة
          حقيقية ولا قراءة من كرت الشبكة.
        </p>
      </section>

      {/* Live throughput monitor (simulated, Mbit/s) */}
      <section
        className="min-w-0 rounded-2xl border border-primary/30 bg-primary/[0.05] p-3.5 sm:p-4"
        aria-labelledby="live-throughput-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <Activity className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h4 id="live-throughput-title" className="text-sm font-semibold text-foreground">
                مراقبة معدل نقل البيانات
              </h4>
              <p className="text-[11px] text-muted-foreground">محاكاة توضيحية من نموذج T_off و T_on</p>
            </div>
          </div>
          <InfoTip label="شرح معدل النقل Mbit/s">
            معدل نقل البيانات هو كمية البيانات المنقولة في الثانية. الوحدة Mbit/s تعني مليون بت في الثانية، وتختلف عن
            MBytes (حجم البيانات). القراءات أثناء التشغيل تتضمن تذبذبًا توضيحيًا ±6% حول القيمة المتوقعة من النموذج.
          </InfoTip>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber
                value={liveThroughput}
                digits={1}
                minWidthCh={5}
                className="text-[2.6rem] leading-none font-bold text-primary sm:text-5xl"
              />
              <span className="mono-num text-base font-semibold text-muted-foreground">Mbit/s</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {samples.length > 0 ? 'آخر قراءة محاكاة' : 'القيمة المتوقعة من النموذج'} · التقدير من النموذج:{' '}
              <span className="mono-num text-foreground">{formatNumber(metrics.throughput, 2)} Mbit/s</span>
            </p>
          </div>
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              config.microwaveOn
                ? 'border-accent/50 bg-accent/10 text-foreground'
                : 'border-border bg-background/70 text-muted-foreground',
            )}
          >
            {config.microwaveOn ? 'الميكروويف ON' : 'الميكروويف OFF'}
          </span>
        </div>

        <p className="mono-num mt-3 overflow-x-auto rounded-lg border border-border bg-background/60 px-2.5 py-1.5 text-[10.5px] whitespace-nowrap text-muted-foreground">
          {`T_off = ${formatNumber(metrics.baseline, 2)} Mbit/s · I = ${formatNumber(metrics.interference, 3)} · T_on = ${formatNumber(
            microwaveThroughput(metrics.baseline, metrics.interference),
            2,
          )} Mbit/s · الحالة الحالية = ${config.microwaveOn ? 'T_on' : 'T_off'}`}
        </p>

        <div className="mt-3">
          <LiveLineChart
            data={throughputData}
            unit="Mbit/s"
            color="var(--chart-1)"
            digits={2}
            height={160}
            referenceValue={Number(metrics.baseline.toFixed(2))}
            referenceLabel="خط الأساس (OFF)"
            ariaLabel={
              throughputData.length > 0
                ? `منحنى معدل النقل المحاكى بوحدة Mbit/s خلال التجربة: آخر قراءة ${formatNumber(liveThroughput, 2)} Mbit/s`
                : 'لا توجد قراءات لمعدل النقل بعد'
            }
            emptyNote="شغّل التجربة لعرض منحنى معدل النقل المحاكى لحظيًا. القيم توضيحية وليست قياسات حقيقية."
          />
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          <StatCell label="الحالي (محاكى)" value={formatNumber(liveThroughput, 2)} unit="Mbit/s" numericValue={liveThroughput} digits={2} />
          <StatCell label="تقدير النموذج" value={formatNumber(metrics.throughput, 2)} unit="Mbit/s" />
          <StatCell label="الدنيا" value={formatStat(throughputStats.min, 2)} unit="Mbit/s" />
          <StatCell label="القصوى" value={formatStat(throughputStats.max, 2)} unit="Mbit/s" />
          <StatCell label="المتوسط" value={formatStat(throughputStats.avg, 2)} unit="Mbit/s" />
          <StatCell label="النهائي" value={formatStat(throughputStats.final, 2)} unit="Mbit/s" />
        </dl>

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
          خط الأساس الحالي: <span className="mono-num">{formatNumber(metrics.baseline, 2)} Mbit/s</span> · التذبذب
          التوضيحي ±6% شكلي ولا يمثل ضجيج قياس حقيقيًا. وحدة Mbit/s تختلف عن MBytes: MBytes = Mbit/s × s ÷ 8.
        </p>
      </section>
    </div>
  )
}
