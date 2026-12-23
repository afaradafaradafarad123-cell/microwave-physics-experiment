'use client'

import { useExperiment } from '@/components/providers/ExperimentProvider'
import { POSITION_LABEL } from '@/lib/simulation'

const SCALE = 60
const OFFSET_X = 165
const OFFSET_Y = 150
const VIEW_W = 820
const VIEW_H = 300

function toX(x: number): number {
  return OFFSET_X + x * SCALE
}

function toY(z: number): number {
  return OFFSET_Y + z * SCALE
}

/** Top-down schematic used when WebGL is unavailable or the 3D context fails. */
export function LabFallback({ reason }: { reason?: string }) {
  const { config, metrics } = useExperiment()
  const { geometry } = metrics
  const router = geometry.router
  const laptop = geometry.laptop
  const microwave = geometry.microwave
  const midX = (toX(router.x) + toX(laptop.x)) / 2
  const isOn = config.microwaveOn

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden bg-background p-3">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="h-full max-h-full w-full max-w-5xl"
        role="img"
        aria-label={`مخطط ثنائي الأبعاد للمختبر: المسافة ${config.distance.toFixed(1)} متر، الميكروويف ${isOn ? 'يعمل' : 'متوقف'}، الموضع: ${POSITION_LABEL[config.position]}`}
      >
        <defs>
          <pattern id="lab-grid-pattern" width={SCALE} height={SCALE} patternUnits="userSpaceOnUse">
            <path d={`M ${SCALE} 0 L 0 0 0 ${SCALE}`} fill="none" stroke="var(--grid-line)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#lab-grid-pattern)" />

        {/* Router-laptop axis */}
        <line
          x1={toX(router.x)}
          y1={toY(router.z)}
          x2={toX(laptop.x)}
          y2={toY(laptop.z)}
          stroke="var(--electric)"
          strokeWidth="2"
          strokeDasharray="8 7"
          opacity="0.75"
        />

        {/* Router */}
        <g transform={`translate(${toX(router.x)}, ${toY(router.z)})`}>
          <rect x="-24" y="-15" width="48" height="30" rx="6" fill="var(--card)" stroke="var(--electric)" strokeWidth="2" />
          <line x1="-14" y1="-15" x2="-17" y2="-29" stroke="var(--electric)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="0" y1="-15" x2="0" y2="-31" stroke="var(--electric)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="14" y1="-15" x2="17" y2="-29" stroke="var(--electric)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="-10" cy="6" r="2.4" fill="var(--electric)" />
          <circle cx="0" cy="6" r="2.4" fill="var(--gold)" />
          <circle cx="10" cy="6" r="2.4" fill="var(--electric)" />
          <text x="0" y="32" textAnchor="middle" fontSize="13" fill="var(--foreground)">
            الراوتر
          </text>
        </g>

        {/* Laptop */}
        <g transform={`translate(${toX(laptop.x)}, ${toY(laptop.z)})`}>
          <rect x="-29" y="-21" width="58" height="42" rx="6" fill="var(--card)" stroke="var(--gold)" strokeWidth="2" />
          <rect x="-21" y="-13" width="42" height="18" rx="2" fill="var(--screen, #04121f)" stroke="var(--gold)" strokeWidth="1" />
          <rect x="-17" y="9" width="34" height="6" rx="1.5" fill="var(--muted)" />
          <text x="0" y="38" textAnchor="middle" fontSize="13" fill="var(--foreground)">
            اللابتوب
          </text>
        </g>

        {/* Distance annotation */}
        <g>
          <rect x={midX - 42} y={toY(0) + 34} width="84" height="22" rx="11" fill="var(--card)" stroke="var(--border)" />
          <text x={midX} y={toY(0) + 49} textAnchor="middle" fontSize="12" fill="var(--gold-strong)" fontWeight="600">
            {`d = ${config.distance.toFixed(1)} m`}
          </text>
        </g>

        {/* Microwave */}
        <g transform={`translate(${toX(microwave.x)}, ${toY(microwave.z)})`}>
          {isOn ? (
            <g opacity="0.7">
              <circle r="46" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="4 6" />
              <circle r="66" fill="none" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="4 8" opacity="0.65" />
              <circle r="88" fill="none" stroke="var(--accent)" strokeWidth="1" strokeDasharray="3 9" opacity="0.4" />
            </g>
          ) : null}
          <rect x="-31" y="-22" width="62" height="44" rx="6" fill="var(--card)" stroke="var(--accent)" strokeWidth="2" />
          <rect x="-25" y="-16" width="36" height="32" rx="3" fill="none" stroke="var(--accent)" strokeWidth="1.4" opacity="0.85" />
          <circle cx="19" cy="-10" r="3" fill={isOn ? 'var(--gold)' : 'var(--muted)'} />
          <rect x="12" y="-2" width="14" height="5" rx="1.5" fill="var(--muted)" />
          <rect x="12" y="6" width="14" height="5" rx="1.5" fill="var(--muted)" />
          <text x="0" y="37" textAnchor="middle" fontSize="12.5" fill="var(--foreground)">
            {`الميكروويف · ${isOn ? 'ON' : 'OFF'}`}
          </text>
        </g>
      </svg>

      <p className="max-w-xl text-center text-[11px] leading-relaxed text-muted-foreground">
        {reason ?? 'وضع العرض ثنائي الأبعاد الاحتياطي: تعذّر تشغيل WebGL على هذا المتصفح. جميع أرقام المحاكاة ولوحة التحكم تعمل بشكل كامل.'}
      </p>
    </div>
  )
}
