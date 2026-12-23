'use client'

import { useMemo, useState } from 'react'
import { FlaskConical, Info } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { ActionButton } from '@/components/ui/action-button'
import { ScrollText } from '@/components/motion/ScrollText'
import { cn } from '@/lib/utils'
import { POSITION_LABEL, computeMetrics, formatNumber } from '@/lib/simulation'
import type { ExperimentConfig } from '@/types/experiment'

const SCENARIOS: { id: string; label: string; config: Omit<ExperimentConfig, 'duration'> }[] = [
  { id: 'near-off', label: '1 m — الميكروويف OFF', config: { distance: 1, microwaveOn: false, position: 'beside-router' } },
  { id: 'near-on', label: '1 m — الميكروويف ON (بجانب اللابتوب)', config: { distance: 1, microwaveOn: true, position: 'beside-laptop' } },
  { id: 'mid-off', label: '4 m — الميكروويف OFF', config: { distance: 4, microwaveOn: false, position: 'beside-router' } },
  { id: 'mid-on-between', label: '4 m — الميكروويف ON (بين الجهازين)', config: { distance: 4, microwaveOn: true, position: 'between' } },
  { id: 'mid-on-away', label: '4 m — الميكروويف ON (بعيدًا عن المسار)', config: { distance: 4, microwaveOn: true, position: 'away' } },
  { id: 'far-off', label: '9 m — الميكروويف OFF', config: { distance: 9, microwaveOn: false, position: 'beside-router' } },
  { id: 'far-on', label: '9 m — الميكروويف ON (بجانب الراوتر)', config: { distance: 9, microwaveOn: true, position: 'beside-router' } },
]

const PRESETS: { label: string; a: string; b: string }[] = [
  { label: 'أثر المسافة (OFF في الحالتين)', a: 'near-off', b: 'far-off' },
  { label: 'أثر الميكروويف عند 4 m', a: 'mid-off', b: 'mid-on-between' },
  { label: 'أثر الموضع عند 4 m', a: 'mid-on-between', b: 'mid-on-away' },
]

interface Evaluation {
  consistent: boolean
  neutral?: boolean
  title: string
  detail: string
}

function evaluate(
  a: ReturnType<typeof computeMetrics>,
  b: ReturnType<typeof computeMetrics>,
  cfgA: Omit<ExperimentConfig, 'duration'>,
  cfgB: Omit<ExperimentConfig, 'duration'>,
): Evaluation {
  const sameDistance = Math.abs(a.distance - b.distance) < 0.001
  const sameState = cfgA.microwaveOn === cfgB.microwaveOn
  const samePosition = cfgA.position === cfgB.position
  const stateLabel = cfgA.microwaveOn ? 'ON' : 'OFF'

  if (sameDistance && !sameState) {
    const offValue = cfgA.microwaveOn ? b.throughput : a.throughput
    const onValue = cfgA.microwaveOn ? a.throughput : b.throughput
    const consistent = offValue > onValue
    return {
      consistent,
      title: consistent
        ? 'نتائج المحاكاة تتفق مع الفرضية في هذا السيناريو.'
        : 'نتائج المحاكاة لا تتفق مع الفرضية في هذا السيناريو.',
      detail: consistent
        ? `عند تثبيت المسافة (${formatNumber(a.distance, 1)} m) كان معدل النقل مع OFF (${formatNumber(offValue, 2)} Mbit/s) أعلى من ON (${formatNumber(onValue, 2)} Mbit/s).`
        : `عند تثبيت المسافة (${formatNumber(a.distance, 1)} m) لم ينخفض معدل النقل مع تشغيل الميكروويف (OFF: ${formatNumber(offValue, 2)} — ON: ${formatNumber(onValue, 2)} Mbit/s).`,
    }
  }

  if (!sameDistance && sameState && samePosition) {
    const closer = a.distance < b.distance ? a : b
    const farther = a.distance < b.distance ? b : a
    const consistent = closer.throughput > farther.throughput
    return {
      consistent,
      title: consistent
        ? 'نتائج المحاكاة تتفق مع الفرضية في هذا السيناريو.'
        : 'نتائج المحاكاة لا تتفق مع الفرضية في هذا السيناريو.',
      detail: `بنفس حالة الميكروويف (${stateLabel}) ونفس موضعه: المسافة ${formatNumber(closer.distance, 1)} m تعطي ${formatNumber(closer.throughput, 2)} Mbit/s مقابل ${formatNumber(farther.throughput, 2)} Mbit/s عند ${formatNumber(farther.distance, 1)} m.`,
    }
  }

  if (sameDistance && sameState && !samePosition) {
    const nearerPath = a.interference < b.interference ? a : b
    const away = a.interference < b.interference ? b : a
    const consistent = nearerPath.throughput > away.throughput
    return {
      consistent,
      title: 'تتفق النتيجة مع التوقع: القرب من مسار الإشارة يزيد التداخل.',
      detail: `عند تثبيت المسافة (${formatNumber(a.distance, 1)} m) وحالة ON: الموضع الأبعد عن المسار يعطي I = ${formatNumber(away.interference, 3)} ومعدل نقل ${formatNumber(away.throughput, 2)} Mbit/s، مقابل I = ${formatNumber(nearerPath.interference, 3)} ومعدل ${formatNumber(nearerPath.throughput, 2)} Mbit/s للموضع الأقرب إلى المسار.`,
    }
  }

  if (sameDistance && sameState && samePosition) {
    return {
      consistent: false,
      neutral: true,
      title: 'السيناريوان متطابقان تمامًا.',
      detail: 'غيّر المسافة أو حالة الميكروويف أو موضعه في أحد السيناريوهين للحصول على مقارنة ذات معنى.',
    }
  }

  return {
    consistent: false,
    neutral: true,
    title: 'تغيّر أكثر من متغير في آن واحد: لا يمكن عزل أثر أيٍّ منها.',
    detail:
      'لتطبيق مبدأ ضبط المتغيرات، ثبّت جميع العوامل وغيّر عاملًا واحدًا فقط (المسافة، أو حالة الميكروويف، أو موضعه) بين السيناريوهين.',
  }
}

function ScenarioCard({
  slot,
  value,
  onChange,
  metrics,
  accent,
}: {
  slot: 'A' | 'B'
  value: string
  onChange: (value: string) => void
  metrics: ReturnType<typeof computeMetrics>
  accent: string
}) {
  const scenario = SCENARIOS.find((item) => item.id === value) ?? SCENARIOS[0]
  return (
    <div className="rounded-xl border border-border bg-background/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className={cn('mono-num rounded-md px-2 py-0.5 text-xs font-bold', accent)}>السيناريو {slot}</span>
        <label htmlFor={`scenario-${slot}`} className="sr-only">
          اختر السيناريو {slot}
        </label>
        <select
          id={`scenario-${slot}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field-input !min-h-10 max-w-[16rem] !text-xs"
        >
          {SCENARIOS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
        <div>
          <dt className="text-muted-foreground">المسافة</dt>
          <dd className="mono-num mt-0.5 text-base font-semibold text-foreground">{formatNumber(metrics.distance, 1)} m</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">حالة الميكروويف</dt>
          <dd className="mt-0.5 text-base font-semibold text-foreground">
            {scenario.config.microwaveOn ? 'ON' : 'OFF'}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">الموضع</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground">{POSITION_LABEL[scenario.config.position]}</dd>
        </div>
        <div className="col-span-2 rounded-lg bg-muted/60 px-3 py-2">
          <dt className="text-[11px] text-muted-foreground">معدل النقل المحاكى</dt>
          <dd className="mono-num mt-0.5 text-2xl font-bold text-primary">{formatNumber(metrics.throughput, 2)} Mbit/s</dd>
          <dd className="mt-1 text-[11px] text-muted-foreground">
            خط الأساس: {formatNumber(metrics.baseline, 2)} Mbit/s · I = {formatNumber(metrics.interference, 3)}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function HypothesisSection() {
  const [aId, setAId] = useState('near-off')
  const [bId, setBId] = useState('far-off')

  const scenarioA = SCENARIOS.find((item) => item.id === aId) ?? SCENARIOS[0]
  const scenarioB = SCENARIOS.find((item) => item.id === bId) ?? SCENARIOS[0]
  const metricsA = useMemo(() => computeMetrics(scenarioA.config), [scenarioA])
  const metricsB = useMemo(() => computeMetrics(scenarioB.config), [scenarioB])
  const verdict = useMemo(
    () => evaluate(metricsA, metricsB, scenarioA.config, scenarioB.config),
    [metricsA, metricsB, scenarioA, scenarioB],
  )

  return (
    <section id="hypothesis" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="اختبار الفرضية"
          title="هل تتفق المحاكاة مع الفرضية؟"
          highlights={['الفرضية']}
          lead="اختر سيناريوهين توضيحيين وقارن مخرجاتهما. الأداة توضح ما إذا كان الاتجاه متسقًا مع الفرضية، وتذكّرك دائمًا بأن المحاكاة ليست إثباتًا علميًا."
        />

        <figure className="panel mt-8 overflow-hidden">
          <div className="sci-grid-fine bg-card/70 p-5 sm:p-7">
            <figcaption className="eyebrow" data-reveal="up">
              الفرضية المقترحة
            </figcaption>
            <blockquote className="mt-3 font-serif text-xl leading-relaxed font-bold text-foreground sm:text-2xl">
              <ScrollText
                as="p"
                text="«قد يؤدي تقليل المسافة بين الراوتر واللابتوب إلى زيادة معدل نقل البيانات، بينما قد يقلل تداخل الميكروويف من معدل النقل في ظروف معينة.»"
                highlights={['تقليل المسافة', 'تداخل الميكروويف']}
              />
            </blockquote>
          </div>
        </figure>

        <div className="panel mt-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">اختبارات سريعة:</span>
            {PRESETS.map((preset) => (
              <ActionButton
                key={preset.label}
                size="sm"
                variant={aId === preset.a && bId === preset.b ? 'accent' : 'outline'}
                onClick={() => {
                  setAId(preset.a)
                  setBId(preset.b)
                }}
              >
                {preset.label}
              </ActionButton>
            ))}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <ScenarioCard slot="A" value={aId} onChange={setAId} metrics={metricsA} accent="bg-chart-1/15 text-chart-1" />
            <ScenarioCard slot="B" value={bId} onChange={setBId} metrics={metricsB} accent="bg-chart-2/15 text-chart-2" />
          </div>

          <div
            className={cn(
              'mt-4 flex items-start gap-3 rounded-xl border p-4',
              verdict.neutral
                ? 'border-border bg-muted/60'
                : verdict.consistent
                  ? 'border-primary/40 bg-primary/[0.07]'
                  : 'border-destructive/40 bg-destructive/[0.06]',
            )}
            role="status"
            aria-live="polite"
          >
            <FlaskConical
              className={cn(
                'mt-0.5 size-5 shrink-0',
                verdict.neutral ? 'text-muted-foreground' : verdict.consistent ? 'text-primary' : 'text-destructive',
              )}
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">{verdict.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{verdict.detail}</p>
              <p className="mono-num mt-2 text-xs text-muted-foreground">
                Δ معدل النقل (A − B) = {formatNumber(metricsA.throughput - metricsB.throughput, 2)} Mbit/s
              </p>
            </div>
          </div>

          <p
            data-reveal="up"
            className="mt-4 flex items-start gap-2 rounded-xl border border-gold/45 bg-gold/10 p-3.5 text-xs leading-relaxed text-foreground sm:text-sm"
          >
            <Info className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
            <span>
              <span className="font-semibold">تنبيه منهجي:</span> نتيجة «تتفق مع الفرضية» تعني فقط أن اتجاه الأرقام في
              المحاكاة يوافق ما توقّعناه. المحاكاة <span className="font-semibold">لا تُثبت</span> الفرضية؛ اختبار الفرضية
              علميًا يتطلب قياسات حقيقية متكررة بشروط مضبوطة كما في قسم المنهجية.
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
