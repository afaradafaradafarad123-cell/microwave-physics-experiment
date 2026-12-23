import type {
  ExperimentConfig,
  LabGeometry,
  MicrowavePosition,
  SimulationMetrics,
  Vec2,
} from '@/types/experiment'

export const SIMULATION_LABEL = 'محاكاة توضيحية — ليست قياسات حقيقية.'
export const WIFI_FREQUENCY_GHZ = 2.4
export const DISTANCE_MIN = 1
export const DISTANCE_MAX = 10
export const DISTANCE_STEP = 0.5
export const DURATION_OPTIONS = [5, 10, 15] as const

export const POSITION_OPTIONS: { value: MicrowavePosition; label: string; short: string }[] = [
  { value: 'beside-router', label: 'بجانب الراوتر', short: 'بجانب الراوتر' },
  { value: 'between', label: 'بين الراوتر واللابتوب', short: 'بين الجهازين' },
  { value: 'beside-laptop', label: 'بجانب اللابتوب', short: 'بجانب اللابتوب' },
  { value: 'away', label: 'بعيدًا عن المسار المباشر', short: 'بعيدًا عن المسار' },
]

export const POSITION_LABEL: Record<MicrowavePosition, string> = {
  'beside-router': 'بجانب الراوتر',
  between: 'بين الراوتر واللابتوب',
  'beside-laptop': 'بجانب اللابتوب',
  away: 'بعيدًا عن المسار المباشر',
}

export const ROUTER_POSITION: Vec2 = { x: 0, z: 0 }

export function laptopPosition(distance: number): Vec2 {
  return { x: distance, z: 0 }
}

/**
 * Microwave coordinates (metres) relative to the same origin as the router.
 * The 3D laboratory reads the exact same coordinates, so the drawn geometry
 * always matches the numbers used by the model.
 */
export function microwavePosition(distance: number, position: MicrowavePosition): Vec2 {
  switch (position) {
    case 'beside-router':
      return { x: 0.35, z: 1.05 }
    case 'between':
      return { x: distance / 2, z: 0.3 }
    case 'beside-laptop':
      return { x: distance - 0.35, z: 1.05 }
    case 'away':
      return { x: -1.6, z: 1.9 }
  }
}

export function clampDistance(distance: number): number {
  if (!Number.isFinite(distance)) return DISTANCE_MIN
  return Math.min(DISTANCE_MAX, Math.max(DISTANCE_MIN, distance))
}

/** Shortest distance from point P to the segment AB (not the infinite line). */
export function pointToSegment(px: number, pz: number, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const lengthSquared = dx * dx + dz * dz
  const t =
    lengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, ((px - a.x) * dx + (pz - a.z) * dz) / lengthSquared))
  const closestX = a.x + t * dx
  const closestZ = a.z + t * dz
  return Math.hypot(px - closestX, pz - closestZ)
}

export function geometryFor(distance: number, position: MicrowavePosition): LabGeometry {
  const d = clampDistance(distance)
  const router = ROUTER_POSITION
  const laptop = laptopPosition(d)
  const microwave = microwavePosition(d, position)
  return {
    router,
    laptop,
    microwave,
    r: Math.hypot(microwave.x - laptop.x, microwave.z - laptop.z),
    s: Math.hypot(microwave.x - router.x, microwave.z - router.z),
    p: pointToSegment(microwave.x, microwave.z, router, laptop),
  }
}

/** T_off(d) = max(8, 72 / (1 + 0.18 · (d − 1)^1.6)) — Mbit/s. */
export function baselineThroughput(distance: number): number {
  const d = clampDistance(distance)
  return Math.max(8, 72 / (1 + 0.18 * Math.pow(d - 1, 1.6)))
}

/** I = clamp(0.50·e^(−r/2.5) + 0.20·e^(−s/2.5) + 0.30·e^(−p/1.5), 0, 1). */
export function interferenceFactor(geometry: Pick<LabGeometry, 'r' | 's' | 'p'>): number {
  const raw =
    0.5 * Math.exp(-geometry.r / 2.5) +
    0.2 * Math.exp(-geometry.s / 2.5) +
    0.3 * Math.exp(-geometry.p / 1.5)
  return Math.min(1, Math.max(0, raw))
}

/** T_on = max(1, T_off · (1 − 0.72 · I)) — Mbit/s. */
export function microwaveThroughput(baseline: number, interference: number): number {
  return Math.max(1, baseline * (1 - 0.72 * interference))
}

export function computeMetrics(config: Pick<ExperimentConfig, 'distance' | 'microwaveOn' | 'position'>): SimulationMetrics {
  const distance = clampDistance(config.distance)
  const geometry = geometryFor(distance, config.position)
  const baseline = baselineThroughput(distance)
  const interference = interferenceFactor(geometry)
  const onThroughput = microwaveThroughput(baseline, interference)
  const throughput = config.microwaveOn ? onThroughput : baseline
  return {
    distance,
    baseline,
    throughput,
    interference,
    degradationPct: ((baseline - onThroughput) / baseline) * 100,
    geometry,
  }
}

/** ±6% random variation, applied only to simulated terminal samples. */
export function noisyThroughput(expected: number, random = Math.random): number {
  const variation = (random() * 2 - 1) * 0.06
  return Math.max(0.1, expected * (1 + variation))
}

/** Transfer in MBytes for an interval: Mbit/s × seconds ÷ 8 (decimal units). */
export function transferMBytes(throughput: number, seconds: number): number {
  return (throughput * seconds) / 8
}

export function curveData(position: MicrowavePosition, points = 19) {
  const step = (DISTANCE_MAX - DISTANCE_MIN) / (points - 1)
  return Array.from({ length: points }, (_, index) => {
    const d = DISTANCE_MIN + index * step
    const metrics = computeMetrics({ distance: d, microwaveOn: true, position })
    return {
      distance: Number(d.toFixed(2)),
      off: Number(metrics.baseline.toFixed(2)),
      on: Number(metrics.throughput.toFixed(2)),
    }
  })
}

export function positionComparison(distance: number) {
  return POSITION_OPTIONS.map((option) => {
    const metrics = computeMetrics({ distance, microwaveOn: true, position: option.value })
    return {
      position: option.value,
      label: option.short,
      fullLabel: option.label,
      throughput: metrics.throughput,
      baseline: metrics.baseline,
      interference: metrics.interference,
      degradationPct: metrics.degradationPct,
    }
  })
}

export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}
