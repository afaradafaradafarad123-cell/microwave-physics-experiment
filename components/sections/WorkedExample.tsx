'use client'

import { Calculator } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { formatNumber } from '@/lib/simulation'

export function WorkedExample() {
  const { config, metrics, positionLabel, isCustomLayout } = useExperiment()
  const { geometry } = metrics
  const signal = metrics.signal

  const termR = 0.5 * Math.exp(-geometry.r / 2.5)
  const termS = 0.2 * Math.exp(-geometry.s / 2.5)
  const termP = 0.3 * Math.exp(-geometry.p / 1.5)
  const rawSum = termR + termS + termP

  const rows = [
    {
      label: 'المسافة d (من إحداثيات الأجهزة)',
      formula: 'd = |laptop − router|',
      value: `${formatNumber(metrics.distance, 2)} m`,
    },
    {
      label: 'خط الأساس T_off(d)',
      formula: '72 / (1 + 0.18·(d−1)^1.6)',
      value: `${formatNumber(metrics.baseline, 2)} Mbit/s`,
    },
    {
      label: 'r — الميكروويف إلى اللابتوب',
      formula: '√((x_m − d)² + z_m²)',
      value: `${formatNumber(geometry.r, 3)} m`,
    },
    {
      label: 's — الميكروويف إلى الراوتر',
      formula: '√(x_m² + z_m²)',
      value: `${formatNumber(geometry.s, 3)} m`,
    },
    {
      label: 'p — أقصر مسافة إلى قطعة المسار',
      formula: 'dist(microwave, segment(router, laptop))',
      value: `${formatNumber(geometry.p, 3)} m`,
    },
    {
      label: 'حد r في معامل التداخل',
      formula: '0.50 · e^(−r/2.5)',
      value: formatNumber(termR, 4),
    },
    {
      label: 'حد s في معامل التداخل',
      formula: '0.20 · e^(−s/2.5)',
      value: formatNumber(termS, 4),
    },
    {
      label: 'حد p في معامل التداخل',
      formula: '0.30 · e^(−p/1.5)',
      value: formatNumber(termP, 4),
    },
    {
      label: 'المجموع قبل القص I',
      formula: 'clamp(sum, 0, 1)',
      value: `${formatNumber(rawSum, 4)} → ${formatNumber(metrics.interference, 4)}`,
    },
    {
      label: 'معدل النقل المستخدم في المحاكاة',
      formula: config.microwaveOn ? 'max(1, T_off·(1 − 0.98·I))' : 'T_off(d)',
      value: `${formatNumber(metrics.throughput, 2)} Mbit/s`,
    },
    {
      label: 'خسارة المسار في نموذج الإشارة المستقل',
      formula: '10 · n · log10(d / d_ref)',
      value: `${formatNumber(signal.pathLossDb, 2)} dB`,
    },
    {
      label: 'خسارة التداخل في نموذج الإشارة',
      formula: config.microwaveOn ? '6 · I (dB)' : '0 (الميكروويف OFF)',
      value: `${formatNumber(signal.interferenceLossDb, 2)} dB`,
    },
    {
      label: 'قوة الإشارة التقديرية (قبل تذبذب الانتشار)',
      formula: 'RSSI_ref − خسارة المسار − خسارة التداخل',
      value: `${formatNumber(signal.estimateDbm, 2)} dBm`,
    },
  ]

  return (
    <article className="panel mt-4 p-5 sm:p-6" aria-labelledby="worked-example-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Calculator className="size-5 text-gold-strong" aria-hidden="true" />
          <h3 id="worked-example-title" className="font-serif text-xl font-bold text-foreground">
            مثال محسوب عند إعداداتك الحالية
          </h3>
        </div>
        <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">
          يتحدّث تلقائيًا مع المختبر · {config.microwaveOn ? 'ON' : 'OFF'} — {isCustomLayout ? 'موضع مخصص' : positionLabel}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">
        خطوات الحساب من الإحداثيات الفعلية إلى معدل النقل، أولًا بأول. الأرقام المعروضة مقرّبة للعرض فقط.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-right text-xs sm:text-sm">
          <caption className="sr-only">خطوات الحساب التفصيلية للقيم الحالية</caption>
          <thead>
            <tr className="text-[11px] text-muted-foreground sm:text-xs">
              <th scope="col" className="pb-2 font-medium">الخطوة</th>
              <th scope="col" className="pb-2 font-medium">الصيغة</th>
              <th scope="col" className="pb-2 text-left font-medium">القيمة</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-border">
                <th scope="row" className="py-2.5 pe-3 font-medium text-foreground">
                  {row.label}
                </th>
                <td className="py-2.5 pe-3">
                  <code dir="ltr" className="mono-num rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                    {row.formula}
                  </code>
                </td>
                <td className="mono-num py-2.5 text-left font-semibold text-foreground">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}
