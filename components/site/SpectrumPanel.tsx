import { Laptop, Microwave, Router } from 'lucide-react'

const X0 = 40
const X1 = 600
const F_MIN = 2395
const F_MAX = 2500
const AXIS_Y = 244

function sx(freq: number): number {
  return X0 + ((freq - F_MIN) / (F_MAX - F_MIN)) * (X1 - X0)
}

const CHANNEL_WIDTH_PX = ((20 / (F_MAX - F_MIN)) * (X1 - X0))
const CHANNELS = Array.from({ length: 13 }, (_, index) => ({
  n: index + 1,
  center: 2412 + 5 * index,
}))
const PRIMARY = new Set([1, 6, 11])

const WAVE_PATH = (() => {
  const points: string[] = []
  for (let x = X0; x <= X1; x += 4) {
    const y = 172 + 9 * Math.sin((x - X0) / 8)
    points.push(`${x === X0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`)
  }
  return points.join(' ')
})()

const TICKS = [2400, 2420, 2440, 2460, 2480, 2500]
const MICROWAVE_START = sx(2435)
const MICROWAVE_END = sx(2465)

/** Scientific instrument visual: the 2.4 GHz band, Wi-Fi channels and the 2.45 GHz oven band. */
export function SpectrumPanel() {
  return (
    <div className="panel-glass relative overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">مطياف النطاق</p>
          <h2 className="mt-1 font-serif text-lg font-bold text-foreground sm:text-xl">
            تقاسم الترددات عند 2.4 GHz
          </h2>
        </div>
        <span className="mono-num inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] font-semibold text-foreground">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
          2400 – 2500 MHz
        </span>
      </div>

      <svg
        viewBox="0 0 640 300"
        className="mt-3 h-auto w-full"
        role="img"
        aria-label="مخطط ترددي يوضح قنوات الواي فاي من 1 إلى 13 داخل نطاق 2.4 جيجاهرتز، ونطاق انبعاثات فرن الميكروويف حول 2.45 جيجاهرتز متداخلًا مع القنوات الوسطى."
      >
        {/* Wi-Fi band bracket */}
        <line x1={sx(2400)} x2={sx(2483.5)} y1="48" y2="48" stroke="var(--electric)" strokeWidth="1.4" opacity="0.8" />
        <line x1={sx(2400)} x2={sx(2400)} y1="48" y2="56" stroke="var(--electric)" strokeWidth="1.4" opacity="0.8" />
        <line x1={sx(2483.5)} x2={sx(2483.5)} y1="48" y2="56" stroke="var(--electric)" strokeWidth="1.4" opacity="0.8" />
        <text x={(sx(2400) + sx(2483.5)) / 2} y="38" textAnchor="middle" fontSize="11.5" fill="var(--foreground)" fontWeight="600">
          نطاق Wi‑Fi 2.4 GHz (2400 – 2483.5 MHz)
        </text>

        {/* Wi-Fi channels 1..13 */}
        {CHANNELS.map((channel) => {
          const primary = PRIMARY.has(channel.n)
          return (
            <rect
              key={channel.n}
              x={sx(channel.center) - CHANNEL_WIDTH_PX / 2}
              y={primary ? 212 : 224}
              width={CHANNEL_WIDTH_PX}
              height={primary ? 32 : 20}
              rx="5"
              fill="var(--electric)"
              fillOpacity={primary ? 0.24 : 0.08}
              stroke="var(--electric)"
              strokeOpacity={primary ? 0.75 : 0.32}
              strokeWidth="1.2"
            />
          )
        })}
        {CHANNELS.filter((channel) => PRIMARY.has(channel.n)).map((channel) => (
          <text
            key={`label-${channel.n}`}
            x={sx(channel.center)}
            y={232}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="var(--foreground)"
          >
            {channel.n}
          </text>
        ))}
        <text x={sx(2408)} y="78" textAnchor="middle" fontSize="10.5" fill="var(--muted-foreground)">
          القنوات 1 – 13
        </text>

        {/* Microwave oven emission band around 2.45 GHz */}
        <rect
          x={MICROWAVE_START}
          y={84}
          width={MICROWAVE_END - MICROWAVE_START}
          height={128}
          rx="10"
          fill="var(--accent)"
          fillOpacity="0.18"
          stroke="var(--accent)"
          strokeWidth="1.6"
          strokeOpacity="0.8"
          className="animate-pulse"
        />
        <text x={(MICROWAVE_START + MICROWAVE_END) / 2} y={108} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--foreground)">
          2.45 GHz
        </text>
        <text x={(MICROWAVE_START + MICROWAVE_END) / 2} y={124} textAnchor="middle" fontSize="10.5" fill="var(--muted-foreground)">
          انبعاثات فرن الميكروويف
        </text>
        <line
          x1={(MICROWAVE_START + MICROWAVE_END) / 2}
          x2={(MICROWAVE_START + MICROWAVE_END) / 2}
          y1="212"
          y2="200"
          stroke="var(--accent)"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />

        {/* Animated 2.4 GHz wave crossing the band */}
        <path
          d={WAVE_PATH}
          fill="none"
          stroke="var(--electric)"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.85"
          className="animate-wave-drift"
        />

        {/* Frequency axis */}
        <line x1={X0} x2={X1} y1={AXIS_Y} y2={AXIS_Y} stroke="var(--border)" strokeWidth="1.2" />
        {TICKS.map((tick) => (
          <g key={tick}>
            <line x1={sx(tick)} x2={sx(tick)} y1={AXIS_Y} y2={AXIS_Y + 6} stroke="var(--border)" strokeWidth="1.2" />
            <text x={sx(tick)} y={AXIS_Y + 20} textAnchor="middle" fontSize="10.5" fill="var(--muted-foreground)">
              {tick}
            </text>
          </g>
        ))}
        <text x={(X0 + X1) / 2} y="288" textAnchor="middle" fontSize="10.5" fill="var(--muted-foreground)">
          التردد (MHz)
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm border border-electric bg-electric/20" aria-hidden="true" />
          قنوات Wi‑Fi (1 و6 و11 لا تتداخل فيما بينها)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm border border-accent bg-accent/25" aria-hidden="true" />
          نطاق انبعاثات الفرن ≈ 2435–2465 MHz
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2.5">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
          <Router className="size-4 text-electric" aria-hidden="true" />
          الراوتر
        </span>
        <span className="mono-num flex-1 border-t border-dashed border-border text-center text-[10px] text-muted-foreground">
          d = 1 – 10 m
        </span>
        <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
          <Laptop className="size-4 text-gold-strong" aria-hidden="true" />
          اللابتوب
        </span>
        <span className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent/10 px-2.5 py-1.5 text-[11px] font-medium text-foreground sm:w-auto">
          <Microwave className="size-3.5 text-accent" aria-hidden="true" />
          الميكروويف: OFF / ON عند 2.45 GHz
        </span>
      </div>
    </div>
  )
}
