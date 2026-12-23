'use client'

import { AlertTriangle, ClipboardList } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { InfoTip } from '@/components/ui/info-tip'
import { ActionButton } from '@/components/ui/action-button'
import { LiveMonitors } from './LiveMonitors'
import { cn } from '@/lib/utils'
import { CALIBRATION_NOTE, POSITION_LABEL, SIGNAL_STATUS, WIFI_FREQUENCY_GHZ, formatNumber, signalStatus } from '@/lib/simulation'
import type { ExperimentStatus } from '@/types/experiment'

const STATUS_LABEL: Record<ExperimentStatus, string> = {
  idle: 'جاهزة',
  countdown: 'عدّ تنازلي',
  running: 'قيد التشغيل',
  paused: 'متوقفة مؤقتًا',
  done: 'مكتملة',
}

const STATUS_DOT: Record<ExperimentStatus, string> = {
  idle: 'bg-muted-foreground',
  countdown: 'bg-primary animate-pulse',
  running: 'bg-primary animate-pulse',
  paused: 'bg-gold',
  done: 'bg-accent',
}

interface MetricCardProps {
  label: string
  tip?: string
  tipLabel?: string
  value: string
  unit?: string
  hint?: string
  className?: string
  accent?: boolean
  children?: React.ReactNode
}

function MetricCard({ label, tip, tipLabel, value, unit, hint, className, accent, children }: MetricCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-background/40 p-3 sm:p-3.5',
        accent && 'border-primary/35 bg-primary/[0.06]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] leading-tight font-medium text-muted-foreground sm:text-xs">{label}</span>
        {tip ? (
          <InfoTip label={tipLabel ?? `شرح ${label}`}>
            {tip}
          </InfoTip>
        ) : null}
      </div>
      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <span className={cn('mono-num font-semibold text-foreground', accent ? 'text-fluid-metric' : 'text-xl sm:text-2xl')}>
          {value}
        </span>
        {unit ? <span className="mono-num text-xs font-medium text-muted-foreground">{unit}</span> : null}
      </div>
      {hint ? <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{hint}</p> : null}
      {children}
    </div>
  )
}

export function LiveDashboard() {
  const { config, metrics, status, elapsed, progress, samples, observedMean, positionLabel, openResults, isCustomLayout } =
    useExperiment()

  const delta = metrics.throughput - metrics.baseline
  const statusKey = signalStatus(metrics.throughput, metrics.baseline)
  const signalState = SIGNAL_STATUS[statusKey]
  const statusColor = statusKey === 'strong' ? 'text-emerald-500' : statusKey === 'medium' ? 'text-gold' : statusKey === 'weak' ? 'text-orange-500' : 'text-red-500'
  const interferencePct = Math.round(metrics.interference * 100)
  const statusLabel = status === 'done' ? `مكتملة (${elapsed}/${config.duration} s)` : `${STATUS_LABEL[status]}`

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="dashboard-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id="dashboard-title" className="font-serif text-xl font-bold text-foreground">
            لوحة القياس الحية
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <AlertTriangle className="size-3.5 text-gold" aria-hidden="true" />
            محاكاة توضيحية — ليست قياسات حقيقية. قوة الإشارة قيمة تقديرية من النموذج التعليمي.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-num inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-[11px] text-muted-foreground">
            <span className={cn('size-1.5 rounded-full', STATUS_DOT[status])} aria-hidden="true" />
            {statusLabel} · {WIFI_FREQUENCY_GHZ.toFixed(1)} GHz
          </span>
          {status === 'done' ? (
            <ActionButton variant="gold" size="sm" onClick={openResults}>
              <ClipboardList aria-hidden="true" />
              عرض النتائج النهائية
            </ActionButton>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-primary/35 bg-primary/[0.06] p-4" role="status" aria-label={`حالة الإشارة: ${signalState.label}`}>
        <span className="text-sm font-medium text-muted-foreground">حالة الإشارة</span>
        <span className={`text-3xl font-bold ${statusColor}`}>{signalState.label}</span>
        <span className="flex items-end gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map((bar) => (
            <span key={bar} className={`w-2 rounded-sm ${bar <= signalState.bars ? 'bg-current ' + statusColor : 'bg-muted'}`} style={{ height: 6 + bar * 5 }} />
          ))}
        </span>
        <span className="mono-num text-sm text-muted-foreground">{formatNumber(metrics.throughput, 1)} Mbit/s{config.microwaveOn ? ` · انخفاض ${formatNumber(metrics.degradationPct, 0)}%` : ''}</span>
        <p className="w-full text-[11px] leading-snug text-muted-foreground">{CALIBRATION_NOTE}</p>
      </div>

      <LiveMonitors />

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard
          label="معدل النقل المحاكى"
          value={formatNumber(metrics.throughput, 1)}
          unit="Mbit/s"
          accent
          className="col-span-2"
          tip="معدل نقل البيانات المحسوب من النموذج التوضيحي عند إعداداتك الحالية. الوحدة Mbit/s: مليون بت في الثانية، وتختلف عن MBytes (بايت) وعن packets per second."
          tipLabel="شرح وحدة Mbit/s ومعدل النقل"
          hint={
            config.microwaveOn
              ? `أقل من خط الأساس بنسبة ${formatNumber(metrics.degradationPct, 1)}%`
              : 'الميكروويف متوقف — القيمة تساوي خط الأساس'
          }
        >
          {samples.length > 0 ? (
            <div className="mt-2.5 flex items-end gap-1" aria-hidden="true">
              {samples.map((sample) => {
                const height = Math.max(8, Math.min(100, (sample.throughput / Math.max(metrics.baseline, 1)) * 100))
                return (
                  <span
                    key={sample.second}
                    className="w-full flex-1 rounded-sm bg-primary/60"
                    style={{ height: `${height}%`, minHeight: 4, maxHeight: 40 }}
                  />
                )
              })}
            </div>
          ) : null}
          {observedMean !== null && status !== 'idle' ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              متوسط القراءات المولّدة (<span dir="ltr" className="mono-num">±6%</span>):{' '}
              <span className="mono-num">{formatNumber(observedMean, 2)}</span> Mbit/s
            </p>
          ) : null}
        </MetricCard>

        <MetricCard
          label="خط الأساس (ميكروويف OFF)"
          value={formatNumber(metrics.baseline, 2)}
          unit="Mbit/s"
          hint="T_off(d) من النموذج"
          tip="معدل النقل المتوقع عندما يكون الميكروويف متوقفًا عند نفس المسافة، محسوبًا من المعادلة T_off(d)."
        />

        <MetricCard
          label="معامل التداخل I"
          value={formatNumber(metrics.interference, 3)}
          hint={`${interferencePct}% من القيمة القصوى 1`}
          tip="معامل توضيحي بين 0 و1 يعتمد على مسافات الميكروويف من اللابتوب (r) والراوتر (s) ومسار الإشارة (p). القيم قريبة من 1 تعني تداخلًا أقوى."
        >
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300"
              style={{ width: `${Math.max(2, Math.min(100, interferencePct))}%` }}
            />
          </div>
        </MetricCard>

        <MetricCard
          label="المسافة (المتغير المستقل)"
          value={formatNumber(metrics.distance, 2)}
          unit="m"
          hint="راوتر ← لابتوب (من إحداثيات الأجهزة)"
          tip="المسافة بالمتر بين الراوتر واللابتوب، محسوبة من الإحداثيات الحقيقية للأجهزة في الخريطة والمشهد ثلاثي الأبعاد. هي المتغير المستقل في البحث."
        />

        <MetricCard
          label="حالة الميكروويف"
          value={config.microwaveOn ? 'ON' : 'OFF'}
          hint={isCustomLayout ? 'موضع مخصص' : positionLabel || POSITION_LABEL[config.position]}
          tip="المتغير المقارن الرئيسي: تشغيل الفرن أو إيقافه أثناء القياس. الموضع يحدد المسافات r و s و p."
        />

        <MetricCard
          label="الفرق ON − OFF"
          value={config.microwaveOn ? formatNumber(delta, 2) : '0.00'}
          unit="Mbit/s"
          hint={config.microwaveOn ? `انخفاض ${formatNumber(metrics.degradationPct, 1)}% عن خط الأساس` : 'لا يوجد فرق عند إيقاف الفرن'}
          tip="الفرق بين معدل النقل عند تشغيل الميكروويف وخط الأساس عند إيقافه، محسوبًا من T_on − T_off."
        />

        <MetricCard
          label="حالة التجربة"
          value={STATUS_LABEL[status]}
          hint={`${elapsed} من ${config.duration} ثانية محاكاة`}
          className="col-span-2 lg:col-span-2"
          tip="حالة تشغيل المحاكاة الحالية. كل ثانية محاكاة تمثل فترة 1.00 s في واجهة iperf3 التوضيحية."
        >
          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="تقدّم المحاكاة الحالية"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </MetricCard>
      </div>
    </section>
  )
}
