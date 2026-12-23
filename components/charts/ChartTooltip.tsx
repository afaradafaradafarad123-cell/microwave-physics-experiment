'use client'

import { formatNumber } from '@/lib/simulation'

interface TooltipItem {
  name?: string | number
  value?: number | string
  color?: string
  dataKey?: string | number
  payload?: Record<string, unknown>
}

export interface ChartTooltipProps {
  active?: boolean
  payload?: TooltipItem[]
  label?: string | number
  unit?: string
  header?: string
  labelSuffix?: string
  digits?: number
}

/** Accessible, themed tooltip used across all charts. */
export function ChartTooltip({ active, payload, label, unit = '', header, labelSuffix = '', digits = 2 }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null

  const first = payload[0]
  const fullName =
    first?.payload && typeof first.payload.fullName === 'string' ? first.payload.fullName : undefined
  const title = header ?? fullName ?? (label !== undefined ? `${label}${labelSuffix}` : '')

  return (
    <div
      dir="rtl"
      className="min-w-[10rem] rounded-xl border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg"
    >
      {title ? <p className="mb-1.5 font-semibold">{title}</p> : null}
      <ul className="space-y-1">
        {payload.map((item, index) => (
          <li key={`${item.dataKey ?? index}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color ?? 'var(--primary)' }}
                aria-hidden="true"
              />
              {item.name}
            </span>
            <span className="mono-num font-semibold">
              {typeof item.value === 'number' ? formatNumber(item.value, digits) : item.value}
              {unit ? ` ${unit}` : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
