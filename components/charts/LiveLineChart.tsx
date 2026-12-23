'use client'

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useReducedMotion } from 'framer-motion'
import { ChartTooltip } from './ChartTooltip'
import { formatNumber } from '@/lib/simulation'
import { cn } from '@/lib/utils'

export interface LiveLineChartPoint {
  x: number
  y: number
}

interface LiveLineChartProps {
  data: LiveLineChartPoint[]
  unit: string
  color: string
  ariaLabel: string
  emptyNote?: string
  height?: number
  digits?: number
  /** Optional dashed comparison series (e.g. baseline or a second scenario). */
  referenceValue?: number
  referenceLabel?: string
  className?: string
  /** Draw the line once when the chart opens (results screen); live monitors stay instant. */
  animateIn?: boolean
}

/** Lightweight animated-free chart shared by the live monitors, results and replay screens. */
export function LiveLineChart({
  data,
  unit,
  color,
  ariaLabel,
  emptyNote = 'لا توجد قراءات بعد — شغّل التجربة لعرض المنحنى.',
  height = 170,
  digits = 2,
  referenceValue,
  referenceLabel,
  className,
  animateIn = false,
}: LiveLineChartProps) {
  const reduceMotion = useReducedMotion()
  const animated = animateIn && !reduceMotion

  if (data.length === 0) {
    return (
      <div
        style={{ height }}
        className={cn(
          'flex items-center justify-center rounded-xl border border-dashed border-border px-4 text-center text-xs leading-relaxed text-muted-foreground',
          className,
        )}
      >
        {emptyNote}
      </div>
    )
  }

  const first = data[0].x
  const last = data[data.length - 1].x
  const domain: [number, number] = first === last ? [first - 1, first + 1] : [first, last]
  const chartData =
    referenceValue !== undefined ? data.map((point) => ({ ...point, ref: referenceValue })) : data

  return (
    <div className={cn('w-full', className)}>
      <div dir="ltr" style={{ height }} className="w-full" role="img" aria-label={ariaLabel}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 420, height }}>
          <LineChart data={chartData} margin={{ top: 8, right: 10, left: -16, bottom: 2 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="x"
              type="number"
              domain={domain}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              tickMargin={4}
              allowDecimals={false}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              width={48}
              tickMargin={2}
              tickFormatter={(value: number) => formatNumber(value, digits > 1 ? 0 : 1)}
            />
            <Tooltip
              content={<ChartTooltip unit={unit} labelSuffix=" s" digits={digits} />}
              cursor={{ stroke: 'var(--border)', strokeWidth: 1 }}
              isAnimationActive={false}
            />
            {referenceValue !== undefined ? (
              <Line
                type="monotone"
                dataKey="ref"
                name={referenceLabel ?? 'مرجع'}
                stroke="var(--muted-foreground)"
                strokeWidth={1.6}
                strokeDasharray="5 4"
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            ) : null}
            <Line
              type="monotone"
              dataKey="y"
              name="القراءة"
              stroke={color}
              strokeWidth={2.4}
              dot={data.length === 1 ? { r: 3, fill: color, strokeWidth: 0 } : false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              isAnimationActive={animated}
              animationDuration={1000}
              animationBegin={120}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
