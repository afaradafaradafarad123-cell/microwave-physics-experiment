'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Check,
  Clock,
  Columns2,
  Download,
  FlaskConical,
  Microwave,
  RotateCcw,
  Ruler,
  Save,
  Wifi,
  X,
} from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { LiveLineChart } from '@/components/charts/LiveLineChart'
import { exportRunCsv } from '@/lib/csv'
import { buildScientificAnalysis } from '@/lib/analysis'
import {
  SIGNAL_LEVELS,
  SIGNAL_MODEL_LABEL,
  SIGNAL_SOURCE_LABEL,
  SIMULATION_LABEL,
  formatNumber,
  signalLevel,
} from '@/lib/simulation'
import type { RunStats, SavedScenario } from '@/types/experiment'
import { cn } from '@/lib/utils'
import { gsap, useGSAP } from '@/lib/gsap'

function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  try {
    return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
  } catch {
    return iso
  }
}

function statText(stats: RunStats, key: keyof RunStats, digits: number): string {
  const value = stats[key]
  return typeof value === 'number' && Number.isFinite(value) ? formatNumber(value, digits) : '—'
}

function StatRow({ label, value, unit, strong }: { label: string; value: string; unit?: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-t border-border py-1.5 first:border-t-0 first:pt-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('mono-num text-sm font-semibold', strong ? 'text-primary' : 'text-foreground')}>
        {value}
        {unit && value !== '—' ? (
          <span className="ms-1 text-[10px] font-normal text-muted-foreground">{unit}</span>
        ) : null}
      </dd>
    </div>
  )
}

function scrollToId(id: string) {
  const node = document.getElementById(id)
  if (!node) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}

export function ResultsScreen() {
  const {
    resultsOpen,
    closeResults,
    config,
    layout,
    metrics,
    samples,
    throughputStats,
    signalStats,
    signalEstimate,
    runNumber,
    completedAt,
    history,
    positionLabel,
    saveScenario,
    reset,
    start,
    buildCurrentOutput,
    sendCurrentToComparison,
  } = useExperiment()

  const panelRef = useRef<HTMLDivElement>(null)
  const analysisRef = useRef<HTMLElement>(null)
  const throughputValueRef = useRef<HTMLSpanElement>(null)
  const signalValueRef = useRef<HTMLSpanElement>(null)
  const lastRunRef = useRef<number | null>(null)
  const savedIdRef = useRef<string | null>(null)
  const defaultName = `تجربة #${runNumber} — ${formatNumber(metrics.distance, 1)} m — ${config.microwaveOn ? 'ON' : 'OFF'}`
  const [name, setName] = useState(defaultName)
  const [savedName, setSavedName] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // Snapshot the latest previously saved experiment at the moment a new run opens the screen.
  const previous = useMemo<SavedScenario | null>(
    () => (resultsOpen ? (history.find((item) => item.id !== savedIdRef.current) ?? null) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resultsOpen, runNumber],
  )

  useEffect(() => {
    if (!resultsOpen) return
    if (lastRunRef.current === runNumber) return
    lastRunRef.current = runNumber
    savedIdRef.current = null
    setName(defaultName)
    setSavedName(null)
    setMessage(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsOpen, runNumber])

  useEffect(() => {
    if (!resultsOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeResults()
    }
    window.addEventListener('keydown', onKeyDown)
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [resultsOpen, closeResults])

  // One entrance sequence per completed run: sections rise, timeline bars grow and
  // the two headline numbers count up to their actual recorded averages.
  useGSAP(
    () => {
      if (!resultsOpen) return
      const panel = panelRef.current
      if (!panel) return

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const sections = gsap.utils.toArray<HTMLElement>('[data-results-section]', panel)
        const bars = gsap.utils.toArray<HTMLElement>('[data-result-bar]', panel)
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.06 })

        tl.from(panel, { opacity: 0, y: 18, duration: 0.35, clearProps: 'opacity,transform' })
        if (sections.length) {
          tl.from(
            sections,
            { opacity: 0, y: 16, duration: 0.5, stagger: 0.07, clearProps: 'opacity,transform' },
            '-=0.1',
          )
        }
        if (bars.length) {
          tl.from(
            bars,
            { scaleY: 0, transformOrigin: 'bottom center', duration: 0.4, stagger: 0.025, ease: 'power2.out' },
            0.4,
          )
        }

        const counters = [
          { el: throughputValueRef.current, target: throughputStats.avg ?? metrics.throughput },
          { el: signalValueRef.current, target: signalStats.avg ?? signalEstimate },
        ]
        counters.forEach(({ el, target }, index) => {
          if (!el || !Number.isFinite(target)) return
          const state = { value: 0 }
          tl.to(
            state,
            {
              value: target,
              duration: 0.95,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = formatNumber(state.value, 1)
              },
              onComplete: () => {
                el.textContent = formatNumber(target, 1)
              },
            },
            0.22 + index * 0.1,
          )
        })
      })
    },
    { scope: panelRef, dependencies: [resultsOpen, runNumber], revertOnUpdate: true },
  )

  const output = useMemo(() => {
    if (!resultsOpen) return null
    return buildCurrentOutput()
    // Rebuild only when a new completed run opens the screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsOpen, runNumber])

  const analysis = useMemo(() => {
    if (!resultsOpen) return null
    return buildScientificAnalysis({
      config,
      layout,
      metrics,
      samples,
      throughputStats,
      signalStats,
      previous,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsOpen, runNumber, previous])

  if (!resultsOpen || !analysis) return null

  const avgThroughput = throughputStats.avg ?? metrics.throughput
  const avgSignal = signalStats.avg ?? signalEstimate
  const level = SIGNAL_LEVELS[signalLevel(avgSignal)]
  const onTheoretical = Math.max(0.1, metrics.baseline * (1 - 0.98 * metrics.interference))

  const signalChart = samples.map((sample) => ({ x: sample.second, y: Number(sample.rssi.toFixed(2)) }))
  const throughputChart = samples.map((sample) => ({ x: sample.second, y: Number(sample.throughput.toFixed(2)) }))
  const maxSampleThroughput = Math.max(...throughputChart.map((point) => point.y), 1)

  const handleSave = () => {
    const finalName = name.trim() || defaultName
    const saved = saveScenario(finalName)
    if (!saved) {
      setMessage('تعذّر حفظ النتائج. تأكد من وجود اسم صالح ومن توفر مساحة تخزين محلية.')
      return
    }
    savedIdRef.current = saved.id
    setSavedName(saved.name)
    setMessage(`تم حفظ «${saved.name}» في سجل التجارب مع سلسلتي الزمن ومخططات الإشارة ومعدل النقل.`)
  }

  const handleCompare = () => {
    sendCurrentToComparison()
    window.setTimeout(() => scrollToId('compare'), 90)
  }

  const handleRerun = () => {
    closeResults()
    reset()
    start()
    window.setTimeout(() => {
      const stage = document.getElementById('lab-stage')
      stage?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 90)
  }

  const handleShowAnalysis = () => {
    analysisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    analysisRef.current?.focus({ preventScroll: true })
  }

  const handleExport = () => {
    const built = output ?? buildCurrentOutput()
    const ok = exportRunCsv(built)
    setMessage(ok ? 'تم تصدير نتائج هذه التجربة إلى CSV بترميز UTF-8 مع فصل أعمدة معدل النقل وقوة الإشارة.' : 'لا توجد قراءات لتصديرها.')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="results-title"
      className="no-print fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-ink/80 p-2 backdrop-blur-sm sm:p-4"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="mx-auto my-2 w-full max-w-5xl rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl outline-none sm:my-6 sm:p-7"
      >
        <header data-results-section className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="eyebrow">النتائج النهائية · التجربة رقم {runNumber}</p>
            <h2 id="results-title" className="mt-1 font-serif text-2xl font-bold text-foreground sm:text-3xl">
              نتائج التجربة
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {name.trim() || defaultName} — {config.microwaveOn ? 'الميكروويف ON' : 'الميكروويف OFF'} ·{' '}
              {positionLabel} · {formatNumber(metrics.distance, 1)} m
            </p>
          </div>
          <ActionButton
            variant="outline"
            size="sm"
            onClick={closeResults}
            aria-label="إغلاق شاشة النتائج والعودة إلى المختبر"
          >
            <X aria-hidden="true" />
            العودة إلى المختبر
          </ActionButton>
        </header>

        <p className="mt-3 inline-flex items-start gap-1.5 rounded-xl border border-gold/50 bg-gold/10 px-3 py-2 text-[11px] leading-relaxed text-gold-strong">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          كل القيم في هذه الشاشة ناتجة عن المحاكاة التوضيحية للنموذج الرياضي — ليست قياسات حقيقية. قوة الإشارة (dBm) قيمة
          تقديرية من النموذج التعليمي وليست قراءة فعلية من كرت الشبكة.
        </p>

        {/* A. Experiment information */}
        <section data-results-section className="mt-5" aria-labelledby="results-info-title">
          <h3 id="results-info-title" className="font-serif text-lg font-bold text-foreground">
            معلومات التجربة
          </h3>
          <dl className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { icon: FlaskConical, label: 'رقم التجربة', value: `#${runNumber}` },
              { icon: Clock, label: 'التاريخ والوقت', value: formatDateTime(completedAt) },
              { icon: Ruler, label: 'المسافة (m)', value: formatNumber(metrics.distance, 2) },
              { icon: Clock, label: 'المدة (s)', value: String(config.duration) },
              { icon: Microwave, label: 'حالة الميكروويف', value: config.microwaveOn ? 'ON — يعمل' : 'OFF — متوقف' },
              { icon: Microwave, label: 'موضع الميكروويف', value: positionLabel },
              { icon: Activity, label: 'عدد القراءات المحاكاة', value: String(samples.length) },
              { icon: FlaskConical, label: 'نوع النتيجة', value: 'محاكاة توضيحية' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="rounded-xl border border-border bg-background/50 px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                    <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    {item.label}
                  </dt>
                  <dd className="mono-num mt-1 text-[13px] font-semibold text-foreground">{item.value}</dd>
                </div>
              )
            })}
          </dl>
        </section>

        {/* B. Main results */}
        <section data-results-section className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="النتيجتان الرئيسيتان">
          <article className="rounded-2xl border border-primary/35 bg-primary/[0.06] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Activity className="size-4 text-primary" aria-hidden="true" />
                معدل نقل البيانات
              </h3>
              <span className="rounded-full border border-border bg-background/70 px-2 py-0.5 text-[10px] text-muted-foreground">
                متوسط القراءات المحاكاة
              </span>
            </div>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span ref={throughputValueRef} className="mono-num text-fluid-metric font-bold text-primary">
                {formatNumber(avgThroughput, 1)}
              </span>
              <span className="mono-num text-base font-semibold text-muted-foreground">Mbit/s</span>
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              القيمة المتوقعة من النموذج: <span className="mono-num text-foreground">{formatNumber(metrics.throughput, 2)} Mbit/s</span>{' '}
              · خط الأساس (OFF): <span className="mono-num text-foreground">{formatNumber(metrics.baseline, 2)} Mbit/s</span>
            </p>
          </article>

          <article className="rounded-2xl border border-accent/40 bg-accent/[0.06] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Wifi className="size-4 text-violet" aria-hidden="true" />
                قوة إشارة Wi-Fi
              </h3>
              <span className="rounded-full border border-accent/50 bg-background/70 px-2 py-0.5 text-[10px] font-medium text-foreground">
                تقديرية — ليست قياسًا
              </span>
            </div>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span ref={signalValueRef} className="mono-num text-fluid-metric font-bold text-foreground">
                {formatNumber(avgSignal, 1)}
              </span>
              <span className="mono-num text-base font-semibold text-muted-foreground">dBm</span>
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {SIGNAL_MODEL_LABEL} — {SIGNAL_SOURCE_LABEL} المستوى المقدر: {level.label}.
            </p>
          </article>
        </section>

        {/* C. Additional statistics */}
        <section data-results-section className="mt-5" aria-labelledby="results-stats-title">
          <h3 id="results-stats-title" className="font-serif text-lg font-bold text-foreground">
            إحصاءات إضافية
          </h3>
          <div className="mt-2.5 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/40 p-3.5">
              <h4 className="text-xs font-semibold text-primary">معدل النقل المحاكى (Mbit/s)</h4>
              <dl className="mt-2">
                <StatRow label="أول قراءة" value={statText(throughputStats, 'initial', 2)} unit="Mbit/s" />
                <StatRow label="آخر قراءة" value={statText(throughputStats, 'final', 2)} unit="Mbit/s" />
                <StatRow label="المتوسط" value={statText(throughputStats, 'avg', 2)} unit="Mbit/s" />
                <StatRow label="أعلى قيمة" value={statText(throughputStats, 'max', 2)} unit="Mbit/s" />
                <StatRow label="أدنى قيمة" value={statText(throughputStats, 'min', 2)} unit="Mbit/s" />
                <StatRow
                  label="معامل التداخل التوضيحي I"
                  value={formatNumber(metrics.interference, 3)}
                />
                <StatRow
                  label="التغير المتوقع عند ON مقارنة بخط الأساس"
                  value={`${formatNumber(metrics.degradationPct, 1)}%`}
                />
              </dl>
            </div>
            <div className="rounded-xl border border-border bg-background/40 p-3.5">
              <h4 className="text-xs font-semibold text-violet">
                قوة الإشارة التقديرية (dBm) — تقدير وليست قراءة فعلية
              </h4>
              <dl className="mt-2">
                <StatRow label="أول تقدير" value={statText(signalStats, 'initial', 1)} unit="dBm" />
                <StatRow label="آخر تقدير" value={statText(signalStats, 'final', 1)} unit="dBm" />
                <StatRow label="المتوسط" value={statText(signalStats, 'avg', 1)} unit="dBm" />
                <StatRow label="أعلى قيمة" value={statText(signalStats, 'max', 1)} unit="dBm" />
                <StatRow label="أدنى قيمة" value={statText(signalStats, 'min', 1)} unit="dBm" />
                <StatRow
                  label="التقدير قبل تذبذب الانتشار"
                  value={formatNumber(signalEstimate, 1)}
                  unit="dBm"
                />
                <StatRow
                  label="خسارة التداخل التقديرية"
                  value={formatNumber(metrics.signal.interferenceLossDb, 2)}
                  unit="dB"
                />
              </dl>
            </div>
          </div>
        </section>

        {/* D. Visualizations */}
        <section data-results-section className="mt-5" aria-labelledby="results-viz-title">
          <h3 id="results-viz-title" className="font-serif text-lg font-bold text-foreground">
            الرسوم والتحليل
          </h3>

          <div className="mt-2.5 grid gap-3 lg:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-border bg-background/40 p-3.5">
              <h4 className="text-xs font-semibold text-primary">سجل معدل النقل المحاكى (Mbit/s)</h4>
              <div className="mt-2">
                <LiveLineChart
                  data={throughputChart}
                  unit="Mbit/s"
                  color="var(--chart-1)"
                  digits={2}
                  height={170}
                  ariaLabel={`منحنى معدل النقل المحاكى خلال التجربة: المتوسط ${formatNumber(avgThroughput, 2)} Mbit/s`}
                  emptyNote="لا توجد قراءات محفوظة لهذه التجربة."
                  animateIn
                />
              </div>
            </div>
            <div className="min-w-0 rounded-xl border border-border bg-background/40 p-3.5">
              <h4 className="text-xs font-semibold text-violet">سجل قوة الإشارة التقديرية (dBm)</h4>
              <div className="mt-2">
                <LiveLineChart
                  data={signalChart}
                  unit="dBm"
                  color="var(--accent)"
                  digits={1}
                  height={170}
                  ariaLabel={`منحنى قوة الإشارة التقديرية خلال التجربة: المتوسط ${formatNumber(avgSignal, 1)} dBm`}
                  emptyNote="لا توجد قراءات محفوظة لهذه التجربة."
                  animateIn
                />
              </div>
            </div>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/40 p-3.5">
              <h4 className="text-xs font-semibold text-foreground">الخط الزمني للتجربة (كل عمود = ثانية محاكاة)</h4>
              {samples.length > 0 ? (
                <div
                  className="mt-3 flex h-24 items-end gap-1"
                  role="img"
                  aria-label={`الخط الزمني للتجربة على مدى ${samples.length} ثانية محاكاة؛ ارتفاع كل عمود يمثل معدل النقل في تلك الثانية`}
                >
                  {samples.map((sample) => {
                    const height = Math.max(8, Math.min(100, (sample.throughput / maxSampleThroughput) * 100))
                    return (
                      <span
                        key={sample.second}
                        data-result-bar
                        title={`الثانية ${sample.second}: ${formatNumber(sample.throughput, 2)} Mbit/s · ${formatNumber(sample.rssi, 1)} dBm`}
                        className="flex-1 rounded-t-sm bg-primary/65"
                        style={{ height: `${height}%` }}
                      />
                    )
                  })}
                </div>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">لا يوجد خط زمني محفوظ.</p>
              )}
              <div className="mono-num mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                <span>1 s</span>
                <span>{samples.length} s</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background/40 p-3.5">
              <h4 className="text-xs font-semibold text-foreground">مقارنة الميكروويف ON / OFF (Mbit/s)</h4>
              <div className="mt-3 space-y-3">
                {[
                  { label: 'OFF — خط الأساس', value: metrics.baseline, color: 'bg-primary/70' },
                  {
                    label: config.microwaveOn ? 'ON — الحالة الحالية في النموذج' : 'ON — تقدير افتراضي للموضع الحالي',
                    value: config.microwaveOn ? metrics.throughput : onTheoretical,
                    color: 'bg-accent/80',
                  },
                ].map((row) => {
                  const maxValue = Math.max(metrics.baseline, onTheoretical, metrics.throughput, 1)
                  return (
                    <div key={row.label}>
                      <div className="flex items-baseline justify-between gap-2 text-[11px]">
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="mono-num font-semibold text-foreground">{formatNumber(row.value, 2)}</span>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <div
                          className={cn('h-full rounded-full', row.color)}
                          style={{ width: `${Math.max(3, (row.value / maxValue) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="mt-3 text-[10.5px] leading-relaxed text-muted-foreground">
                التغير المتوقع في النموذج عند تشغيل الميكروويف: {formatNumber(metrics.degradationPct, 1)}% مقارنة بخط
                الأساس — محاكاة توضيحية.
              </p>
            </div>
          </div>

          <section
            ref={analysisRef}
            id="result-analysis"
            tabIndex={-1}
            aria-labelledby="result-analysis-title"
            className="mt-3 rounded-xl border border-gold/40 bg-gold/[0.05] p-4 outline-none"
          >
            <h4 id="result-analysis-title" className="font-serif text-lg font-bold text-foreground">
              التفسير العلمي للنتائج
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground">{analysis.summary}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {analysis.blocks.map((block) => (
                <article key={block.id} className="rounded-lg border border-border bg-background/60 p-3">
                  <h5 className="text-xs font-semibold text-foreground">{block.title}</h5>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{block.body}</p>
                </article>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-border bg-background/60 p-3">
              <h5 className="text-xs font-semibold text-foreground">القيود العلمية الواجبة الذكر</h5>
              <ul className="mt-1.5 list-disc space-y-1 pr-5 text-[11.5px] leading-relaxed text-muted-foreground marker:text-gold-strong">
                {analysis.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <p className="mt-2 text-[11px] font-medium text-gold-strong">{analysis.disclaimer}</p>
          </section>
        </section>

        {/* E. Actions */}
        <section data-results-section className="mt-5 border-t border-border pt-4" aria-labelledby="results-actions-title">
          <h3 id="results-actions-title" className="font-serif text-lg font-bold text-foreground">
            الإجراءات
          </h3>
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor="results-name" className="text-xs font-medium text-foreground">
                اسم التجربة المحفوظة
              </label>
              <input
                id="results-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={60}
                disabled={Boolean(savedName)}
                className="field-input mt-1"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <ActionButton variant="accent" size="sm" onClick={handleSave} disabled={Boolean(savedName)}>
              {savedName ? <Check aria-hidden="true" /> : <Save aria-hidden="true" />}
              {savedName ? 'تم حفظ النتائج' : 'احفظ النتائج'}
            </ActionButton>
            <ActionButton variant="primary" size="sm" onClick={handleCompare}>
              <Columns2 aria-hidden="true" />
              قارن بتجربة أخرى
            </ActionButton>
            <ActionButton variant="outline" size="sm" onClick={handleRerun}>
              <RotateCcw aria-hidden="true" />
              أعد التجربة
            </ActionButton>
            <ActionButton variant="outline" size="sm" onClick={handleShowAnalysis}>
              <FlaskConical aria-hidden="true" />
              اعرض التحليل العلمي
            </ActionButton>
            <ActionButton variant="outline" size="sm" onClick={handleExport}>
              <Download aria-hidden="true" />
              تصدير النتائج CSV
            </ActionButton>
          </div>
          <div aria-live="polite" className="min-h-5">
            {message ? <p className="mt-2 text-xs text-muted-foreground">{message}</p> : null}
          </div>
          <p className="mt-2 text-[11px] text-gold-strong">{SIMULATION_LABEL}</p>
        </section>
      </div>
    </div>
  )
}
