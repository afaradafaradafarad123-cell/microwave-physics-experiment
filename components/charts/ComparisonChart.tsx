'use client'

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ChartCard } from './ChartCard'
import { ChartSkeleton, useChartMount } from './useChartMount'
import { ChartTooltip } from './ChartTooltip'
import { formatNumber } from '@/lib/simulation'

export function ComparisonChart() {
  const { metrics, positionLabel, isCustomLayout } = useExperiment()
  const { ref: chartRef, ready, animate } = useChartMount(900)
  const baseline = metrics.baseline
  // ON value uses the same live geometry as the model (identical to metrics when ON).
  const onValue = Math.max(0.1, baseline * (1 - 0.98 * metrics.interference))
  const reduction = baseline > 0 ? ((baseline - onValue) / baseline) * 100 : 0

  const data = [
    { key: 'off', name: 'OFF', value: Number(baseline.toFixed(2)), fill: 'var(--chart-1)' },
    { key: 'on', name: 'ON', value: Number(onValue.toFixed(2)), fill: 'var(--chart-2)' },
  ]

  return (
    <ChartCard
      title="مقارنة ON / OFF عند المسافة المحددة"
      description={`قارن معدل النقل المحاكى عند ${formatNumber(metrics.distance, 2)} m بين إيقاف الميكروويف وتشغيله في موضعه الحالي: ${isCustomLayout ? 'موضع مخصص' : positionLabel}.`}
      footnote="المحور الرأسي: معدل النقل (Mbit/s). المقياس موحد ليسمح بالمقارنة المباشرة بين العمودين."
    >
      <div className="grid grid-cols-2 gap-2 text-xs" aria-hidden="true">
        <div className="rounded-xl border border-border bg-background/40 px-3 py-2">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-chart-1" />
            الميكروويف OFF
          </div>
          <div className="mono-num mt-1 text-lg font-semibold text-foreground">
            {formatNumber(baseline, 2)} <span className="text-xs font-normal text-muted-foreground">Mbit/s</span>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-background/40 px-3 py-2">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-chart-2" />
            الميكروويف ON
          </div>
          <div className="mono-num mt-1 text-lg font-semibold text-foreground">
            {formatNumber(onValue, 2)} <span className="text-xs font-normal text-muted-foreground">Mbit/s</span>
          </div>
        </div>
      </div>

      <div ref={chartRef} dir="ltr" className="mt-2 h-[200px] w-full sm:h-[215px]" aria-hidden="true">
        {!ready ? (
          <ChartSkeleton />
        ) : (
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 460, height: 230 }}>
          <BarChart data={data} margin={{ top: 14, right: 16, left: -14, bottom: 4 }} barCategoryGap="28%">
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12, fontWeight: 600 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              tickMargin={6}
            />
            <YAxis
              domain={[0, 80]}
              ticks={[0, 20, 40, 60, 80]}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              width={44}
            />
            <Tooltip
              content={<ChartTooltip unit="Mbit/s" header="معدل النقل المحاكى" />}
              cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
            />
            <Bar
              dataKey="value"
              name="معدل النقل"
              radius={[8, 8, 0, 0]}
              isAnimationActive={animate}
              animationDuration={850}
            >
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>

      <p className="mt-1 rounded-xl border border-border bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
        التغيير المتوقع عند تشغيل الميكروويف:{' '}
        <span className="mono-num font-semibold text-foreground">
          {formatNumber(-(baseline - onValue), 2)} Mbit/s ({formatNumber(-reduction, 1)}%)
        </span>{' '}
        — محاكاة توضيحية.
      </p>

      <div className="sr-only">
        <table>
        <caption>مقارنة معدل النقل المحاكى عند إيقاف الميكروويف وتشغيله</caption>
        <thead>
          <tr>
            <th scope="col">الحالة</th>
            <th scope="col">معدل النقل (Mbit/s)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>OFF</td>
            <td>{formatNumber(baseline, 2)}</td>
          </tr>
          <tr>
            <td>ON</td>
            <td>{formatNumber(onValue, 2)}</td>
          </tr>
        </tbody>
      </table>
        </div>
    </ChartCard>
  )
}
