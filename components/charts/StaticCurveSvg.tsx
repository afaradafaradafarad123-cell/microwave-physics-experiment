import type { MicrowavePosition } from '@/types/experiment'
import { POSITION_LABEL, curveData } from '@/lib/simulation'

interface StaticCurveSvgProps {
  position?: MicrowavePosition
  distance: number
  className?: string
}

const WIDTH = 560
const HEIGHT = 230
const PAD_L = 46
const PAD_R = 14
const PAD_T = 14
const PAD_B = 34
const PLOT_W = WIDTH - PAD_L - PAD_R
const PLOT_H = HEIGHT - PAD_T - PAD_B

function xPos(distance: number) {
  return PAD_L + ((distance - 1) / 9) * PLOT_W
}

function yPos(value: number) {
  return PAD_T + (1 - value / 80) * PLOT_H
}

/** Print-friendly static version of the distance-throughput curve. */
export function StaticCurveSvg({ position = 'beside-router', distance, className }: StaticCurveSvgProps) {
  const data = curveData(position)
  const offPoints = data.map((row) => `${xPos(row.distance).toFixed(1)},${yPos(row.off).toFixed(1)}`).join(' ')
  const onPoints = data.map((row) => `${xPos(row.distance).toFixed(1)},${yPos(row.on).toFixed(1)}`).join(' ')
  const selected = data.reduce((best, row) =>
    Math.abs(row.distance - distance) < Math.abs(best.distance - distance) ? row : best,
  )

  return (
    <figure className={className}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`منحنى معدل النقل المحاكى مقابل المسافة عند إيقاف الميكروويف وتشغيله في موضع ${POSITION_LABEL[position]}، والمسافة المحددة ${distance.toFixed(1)} متر`}
        className="h-auto w-full"
      >
        {[0, 20, 40, 60, 80].map((tick) => (
          <g key={tick}>
            <line
              x1={PAD_L}
              x2={WIDTH - PAD_R}
              y1={yPos(tick)}
              y2={yPos(tick)}
              stroke="var(--border)"
              strokeWidth="1"
              strokeDasharray={tick === 0 ? undefined : '3 4'}
            />
            <text x={PAD_L - 8} y={yPos(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">
              {tick}
            </text>
          </g>
        ))}

        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((tick) => (
          <g key={tick}>
            <line x1={xPos(tick)} x2={xPos(tick)} y1={HEIGHT - PAD_B} y2={HEIGHT - PAD_B + 4} stroke="var(--border)" />
            <text
              x={xPos(tick)}
              y={HEIGHT - PAD_B + 16}
              textAnchor="middle"
              fontSize="10"
              fill="var(--muted-foreground)"
            >
              {tick}
            </text>
          </g>
        ))}

        <text x={WIDTH / 2} y={HEIGHT - 4} textAnchor="middle" fontSize="10.5" fill="var(--muted-foreground)">
          المسافة بين الراوتر واللابتوب (m)
        </text>
        <text
          x={12}
          y={HEIGHT / 2}
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--muted-foreground)"
          transform={`rotate(-90 12 ${HEIGHT / 2})`}
        >
          معدل النقل (Mbit/s)
        </text>

        <polyline points={offPoints} fill="none" stroke="var(--chart-1)" strokeWidth="2.4" strokeLinejoin="round" />
        <polyline
          points={onPoints}
          fill="none"
          stroke="var(--chart-2)"
          strokeWidth="2.4"
          strokeDasharray="7 4"
          strokeLinejoin="round"
        />

        <line
          x1={xPos(selected.distance)}
          x2={xPos(selected.distance)}
          y1={PAD_T}
          y2={HEIGHT - PAD_B}
          stroke="var(--muted-foreground)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle cx={xPos(selected.distance)} cy={yPos(selected.off)} r="4" fill="var(--chart-1)" stroke="#ffffff" strokeWidth="1.5" />
        <circle cx={xPos(selected.distance)} cy={yPos(selected.on)} r="4" fill="var(--chart-2)" stroke="#ffffff" strokeWidth="1.5" />

        <g fontSize="10.5" fill="var(--foreground)">
          <line x1={PAD_L + 8} x2={PAD_L + 30} y1={PAD_T + 10} y2={PAD_T + 10} stroke="var(--chart-1)" strokeWidth="2.4" />
          <text x={PAD_L + 36} y={PAD_T + 13.5}>
            الميكروويف OFF
          </text>
          <line
            x1={PAD_L + 8}
            x2={PAD_L + 30}
            y1={PAD_T + 26}
            y2={PAD_T + 26}
            stroke="var(--chart-2)"
            strokeWidth="2.4"
            strokeDasharray="7 4"
          />
          <text x={PAD_L + 36} y={PAD_T + 29.5}>
            الميكروويف ON — {POSITION_LABEL[position]}
          </text>
        </g>
      </svg>
      <figcaption className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
        شكل 1: منحنى توضيحي من النموذج الرياضي (ليس قياسات حقيقية). d = {distance.toFixed(1)} m، وعندها OFF ={' '}
        {selected.off.toFixed(1)} Mbit/s و ON = {selected.on.toFixed(1)} Mbit/s.
      </figcaption>
    </figure>
  )
}
