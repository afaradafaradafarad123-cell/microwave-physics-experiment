'use client'

import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ChartCard } from './ChartCard'
import { ChartSkeleton, useChartMount } from './useChartMount'
import { ChartTooltip } from './ChartTooltip'
import { formatNumber, positionComparison } from '@/lib/simulation'

export function PositionChart() {
  const { config } = useExperiment()
  const { ref: chartRef, ready, animate } = useChartMount(950)
  const rows = useMemo(() => positionComparison(config.distance), [config.distance])
  const data = rows.map((row) => ({
    position: row.position,
    label: row.position === config.position ? `${row.label} (الحالي)` : row.label,
    fullName: row.fullLabel,
    throughput: Number(row.throughput.toFixed(2)),
    interference: Number(row.interference.toFixed(3)),
  }))
  const maxValue = Math.max(...data.map((row) => row.throughput), 1)

  return (
    <ChartCard
      title="أثر موضع الميكروويف"
      description={`معدل النقل المحاكى عند ${formatNumber(config.distance, 1)} m لميكروويف يعمل في كل موضع من المواضع الأربعة. الموضع الحالي معلَّم بالنص.`}
      footnote="المحور الأفقي: معدل النقل (Mbit/s) بمقياس مشترك لكل الأعمدة · المحور الرأسي: موضع الميكروويف."
    >
      <div
        ref={chartRef}
        dir="ltr"
        className="h-[240px] w-full sm:h-[260px]"
        role="img"
        aria-label={`مخطط أثر موضع الميكروويف عند ${formatNumber(config.distance, 1)} متر: ${rows
          .map((row) => `${row.label} ${formatNumber(row.throughput, 1)} Mbit/s`)
          .join('، ')}`}
      >
        {!ready ? (
          <ChartSkeleton />
        ) : (
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 460, height: 230 }}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
            barCategoryGap="24%"
          >
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, Math.ceil((maxValue * 1.15) / 10) * 10]}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              tickMargin={4}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={124}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              interval={0}
            />
            <Tooltip
              content={<ChartTooltip unit="Mbit/s" header="موضع الميكروويف" />}
              cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
            />
            <Bar
              dataKey="throughput"
              name="معدل النقل"
              radius={[0, 8, 8, 0]}
              isAnimationActive={animate}
              animationDuration={900}
            >
              {data.map((row) => (
                <Cell
                  key={row.position}
                  fill={row.position === config.position ? 'var(--chart-4)' : 'var(--chart-2)'}
                  fillOpacity={row.position === config.position ? 1 : 0.75}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>

      <div className="sr-only">
        <table>
        <caption>معدل النقل المحاكى حسب موضع الميكروويف</caption>
        <thead>
          <tr>
            <th scope="col">الموضع</th>
            <th scope="col">معدل النقل (Mbit/s)</th>
            <th scope="col">معامل التداخل I</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.position}>
              <td>{row.fullLabel}</td>
              <td>{formatNumber(row.throughput, 2)}</td>
              <td>{formatNumber(row.interference, 3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
        </div>
    </ChartCard>
  )
}
