'use client'

import { Bookmark } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ChartCard } from './ChartCard'
import { ChartSkeleton, useChartMount } from './useChartMount'
import { ChartTooltip } from './ChartTooltip'
import { SIMULATION_LABEL, formatNumber } from '@/lib/simulation'

export function HistoryChart() {
  const { history } = useExperiment()
  const { ref: chartRef, ready, animate } = useChartMount(850, history.length > 0)
  const items = history.slice(0, 8).reverse()
  const data = items.map((item) => ({
    id: item.id,
    label: item.name.length > 11 ? `${item.name.slice(0, 10)}…` : item.name,
    fullName: `${item.name} · ${item.microwaveOn ? 'ON' : 'OFF'} · ${formatNumber(item.distance, 1)} m`,
    throughput: Number(item.throughput.toFixed(2)),
    microwaveOn: item.microwaveOn,
  }))

  return (
    <ChartCard
      title="سجل التجارب المحفوظة"
      description="مقارنة معدل النقل المحاكى بين أحدث السيناريوهات التي حفظتها (حتى 8 سيناريوهات)."
      footnote="الأعمدة البنفسجية = ميكروويف ON، والأزرق = OFF · كل القيم توضيحية وليست قياسات حقيقية."
    >
      {data.length === 0 ? (
        <div className="flex h-[240px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 text-center sm:h-[260px]">
          <Bookmark className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">لا يوجد سجل بعد</p>
          <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
            احفظ سيناريو من قسم «سجل التجارب المحفوظة»، وسيظهر هنا للمقارنة البصرية بين السيناريوهات.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-hidden="true">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-chart-2" />
              الميكروويف ON
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-chart-1" />
              الميكروويف OFF
            </span>
            <span className="mono-num ms-auto">{history.length} محفوظ</span>
          </div>
          <div
            ref={chartRef}
            dir="ltr"
            className="h-[210px] w-full sm:h-[225px]"
            role="img"
            aria-label={`مخطط أعمدة لمعدل النقل المحاكى للسيناريوهات المحفوظة: ${items
              .map((item) => `${item.name} ${formatNumber(item.throughput, 1)} Mbit/s`)
              .join('، ')}`}
          >
            {!ready ? (
              <ChartSkeleton />
            ) : (
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 460, height: 230 }}>
              <BarChart data={data} margin={{ top: 12, right: 10, left: -14, bottom: 6 }} barCategoryGap="22%">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickMargin={6}
                  interval={0}
                />
                <YAxis
                  domain={[0, 'auto']}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--border)' }}
                  width={44}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<ChartTooltip unit="Mbit/s" />}
                  cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                />
                <Bar
                  dataKey="throughput"
                  name="معدل النقل"
                  radius={[7, 7, 0, 0]}
                  isAnimationActive={animate}
                  animationDuration={850}
                >
                  {data.map((item) => (
                    <Cell key={item.id} fill={item.microwaveOn ? 'var(--chart-2)' : 'var(--chart-1)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>
          <p className="mt-1 text-[11px] text-gold-strong">{SIMULATION_LABEL}</p>
        </>
      )}
    </ChartCard>
  )
}
