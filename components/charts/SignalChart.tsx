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
import {
  POSITION_LABEL,
  SIGNAL_MODEL_LABEL,
  SIGNAL_SOURCE_LABEL,
  computeMetrics,
  formatNumber,
} from '@/lib/simulation'

/** Distance vs estimated RSSI (dBm), OFF vs ON at the currently selected position. */
export function SignalChart() {
  const { config, metrics } = useExperiment()
  const { ref: chartRef, ready, animate } = useChartMount(1000)
  const data = useMemo(
    () =>
      Array.from({ length: 19 }, (_, index) => {
        const distance = 1 + index * 0.5
        const off = computeMetrics({ distance, microwaveOn: false, position: config.position })
        const on = computeMetrics({ distance, microwaveOn: true, position: config.position })
        return {
          distance,
          off: Number(off.signal.estimateDbm.toFixed(2)),
          on: Number(on.signal.estimateDbm.toFixed(2)),
        }
      }),
    [config.position],
  )
  const onLabel = `الميكروويف ON — ${POSITION_LABEL[config.position]}`
  const currentOn = computeMetrics({
    distance: metrics.distance,
    microwaveOn: true,
    position: config.position,
  }).signal.estimateDbm
  const currentOff = computeMetrics({
    distance: metrics.distance,
    microwaveOn: false,
    position: config.position,
  }).signal.estimateDbm

  return (
    <ChartCard
      title="قوة الإشارة التقديرية مقابل المسافة"
      description={`${SIGNAL_MODEL_LABEL} (dBm) — ${SIGNAL_SOURCE_LABEL} منحنيان: إيقاف الميكروويف، وتشغيله في الموضع المحدد حاليًا.`}
      footnote="المحور الأفقي: المسافة بين الراوتر واللابتوب (m) · المحور الرأسي: قوة الإشارة التقديرية (dBm)، والقيم الأقرب إلى الصفر أقوى. تقدير من النموذج التعليمي — ليست قياسات حقيقية."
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
          d = {formatNumber(metrics.distance, 1)} m
        </span>
      </div>

      <div ref={chartRef} dir="ltr" className="h-[240px] w-full sm:h-[260px]" aria-hidden="true">
        {!ready ? (
          <ChartSkeleton />
        ) : (
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 460, height: 230 }}>
            <LineChart data={data} margin={{ top: 8, right: 10, left: -8, bottom: 4 }}>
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
                domain={[-80, -25]}
                ticks={[-80, -70, -60, -50, -40, -30]}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: 'var(--border)' }}
                width={48}
                tickMargin={2}
              />
              <Tooltip
                content={<ChartTooltip unit="dBm" labelSuffix=" m" digits={1} />}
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
                x={metrics.distance}
                y={Number(currentOff.toFixed(2))}
                r={4.5}
                fill="var(--chart-1)"
                stroke="var(--background)"
                strokeWidth={2}
              />
              <ReferenceDot
                x={metrics.distance}
                y={Number(currentOn.toFixed(2))}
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
          <caption>قيم قوة الإشارة التقديرية (dBm) عند إيقاف الميكروويف وتشغيله — تقدير من النموذج التعليمي</caption>
          <thead>
            <tr>
              <th scope="col">المسافة (m)</th>
              <th scope="col">OFF (dBm)</th>
              <th scope="col">ON (dBm)</th>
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
