'use client'

import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ChartCard } from './ChartCard'
import { ChartSkeleton, useChartMount } from './useChartMount'
import { ChartTooltip } from './ChartTooltip'
import { POSITION_LABEL, computeMetrics, curveData, formatNumber } from '@/lib/simulation'

export function ThroughputChart() {
  const { config, metrics } = useExperiment()
  const { ref: chartRef, ready, animate } = useChartMount(1100)
  const data = useMemo(() => curveData(config.position), [config.position])
  const onAtDistance = useMemo(
    () => computeMetrics({ distance: config.distance, microwaveOn: true, position: config.position }).throughput,
    [config.distance, config.position],
  )

  const onLabel = `الميكروويف ON — ${POSITION_LABEL[config.position]}`

  return (
    <ChartCard
      title="معدل النقل مقابل المسافة"
      description="منحنيان توضيحيان: خط الأساس عند إيقاف الميكروويف، ومعدل النقل عند تشغيله في الموضع المحدد حاليًا."
      footnote="المحور الأفقي: المسافة بين الراوتر واللابتوب (m) · المحور الرأسي: معدل النقل (Mbit/s). منحنى ON يعتمد على موضع الميكروويف المختار."
    >
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-hidden="true">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-5 rounded-full bg-chart-1" />
          OFF
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-5 rounded-full border-t-2 border-dashed border-chart-2" />
          {onLabel}
        </span>
        <span className="mono-num ms-auto font-semibold text-foreground">
          d = {formatNumber(config.distance, 1)} m
        </span>
      </div>

      <div ref={chartRef} dir="ltr" className="h-[240px] w-full sm:h-[260px]" aria-hidden="true">
        {!ready ? (
          <ChartSkeleton />
        ) : (
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 460, height: 230 }}>
          <LineChart data={data} margin={{ top: 8, right: 10, left: -14, bottom: 4 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="distance"
              type="number"
              domain={[1, 10]}
              ticks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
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
              tickMargin={2}
            />
            <Tooltip
              content={<ChartTooltip unit="Mbit/s" labelSuffix=" m" />}
              cursor={{ stroke: 'var(--border)', strokeWidth: 1 }}
            />
            <Line
              type="monotone"
              dataKey="off"
              name="الميكروويف OFF"
              stroke="var(--chart-1)"
              strokeWidth={2.6}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={animate}
              animationDuration={1000}
            />
            <Line
              type="monotone"
              dataKey="on"
              name={onLabel}
              stroke="var(--chart-2)"
              strokeWidth={2.6}
              strokeDasharray="7 4"
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={animate}
              animationBegin={160}
              animationDuration={1000}
            />
            <ReferenceDot
              x={config.distance}
              y={Number(metrics.baseline.toFixed(2))}
              r={4.5}
              fill="var(--chart-1)"
              stroke="var(--background)"
              strokeWidth={2}
            />
            <ReferenceDot
              x={config.distance}
              y={Number(onAtDistance.toFixed(2))}
              r={4.5}
              fill="var(--chart-2)"
              stroke="var(--background)"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
        )}
      </div>

      <div className="sr-only">
        <table>
        <caption>قيم معدل النقل المحاكى عند إيقاف الميكروويف وتشغيله</caption>
        <thead>
          <tr>
            <th scope="col">المسافة (m)</th>
            <th scope="col">OFF (Mbit/s)</th>
            <th scope="col">ON (Mbit/s)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.distance}>
              <td>{row.distance}</td>
              <td>{row.off}</td>
              <td>{row.on}</td>
            </tr>
          ))}
        </tbody>
      </table>
        </div>
    </ChartCard>
  )
}
