import type {
  DeviceId,
  ExperimentConfig,
  LabGeometry,
  LabLayout,
  MicrowavePosition,
  RunStats,
  SignalModelResult,
  SimulationMetrics,
  Vec2,
} from '@/types/experiment'

export const SIMULATION_LABEL = 'محاكاة توضيحية — ليست قياسات حقيقية.'
export const WIFI_FREQUENCY_GHZ = 2.4
export const DISTANCE_MIN = 1
export const DISTANCE_MAX = 10
export const DISTANCE_STEP = 0.5
export const DURATION_OPTIONS = [5, 10, 15] as const
export const DURATION_MIN = 3
export const DURATION_MAX = 30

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

export const DEVICE_LABEL: Record<DeviceId, string> = {
  router: 'الراوتر',
  laptop: 'اللابتوب',
  microwave: 'الميكروويف',
}

export const ROUTER_POSITION: Vec2 = { x: 0, z: 0 }

/** World bounds (metres) shared by the 2D map and the 3D lab. */
export const LAB_BOUNDS = { minX: -1.8, maxX: 12.8, minZ: -3.2, maxZ: 6.2 } as const

export function laptopPosition(distance: number): Vec2 {
  return { x: distance, z: 0 }
}

/**
 * Microwave coordinates (metres) relative to the same origin as the router.
 * The 3D laboratory and the 2D map read the exact same coordinates, so the
 * drawn geometry always matches the numbers used by the model.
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

function clampValue(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

function roundPoint(point: Vec2): Vec2 {
  return { x: Math.round(point.x * 1000) / 1000, z: Math.round(point.z * 1000) / 1000 }
}

export function clampPointToLab(point: Vec2): Vec2 {
  return roundPoint({
    x: clampValue(point.x, LAB_BOUNDS.minX, LAB_BOUNDS.maxX),
    z: clampValue(point.z, LAB_BOUNDS.minZ, LAB_BOUNDS.maxZ),
  })
}

/** Canonical layout produced by the distance slider and the preset positions. */
export function defaultLayout(distance: number, position: MicrowavePosition): LabLayout {
  const d = clampDistance(distance)
  return {
    router: { ...ROUTER_POSITION },
    laptop: laptopPosition(d),
    microwave: microwavePosition(d, position),
  }
}

/**
 * Clamps every device inside the shared lab bounds and keeps the
 * router–laptop distance within the experiment's documented 1–10 m range.
 */
export function normalizeLayout(layout: LabLayout): LabLayout {
  const router = clampPointToLab(layout.router)
  let laptop = clampPointToLab(layout.laptop)

  const dx = laptop.x - router.x
  const dz = laptop.z - router.z
  const distance = Math.hypot(dx, dz)

  if (distance < 1e-6) {
    const dirX = router.x + DISTANCE_MIN <= LAB_BOUNDS.maxX ? 1 : -1
    laptop = clampPointToLab({ x: router.x + dirX * DISTANCE_MIN, z: router.z })
  } else if (distance < DISTANCE_MIN) {
    const k = DISTANCE_MIN / distance
    laptop = clampPointToLab({ x: router.x + dx * k, z: router.z + dz * k })
    const adjustedDistance = Math.hypot(laptop.x - router.x, laptop.z - router.z)
    if (adjustedDistance < DISTANCE_MIN - 1e-3) {
      const centerX = (LAB_BOUNDS.minX + LAB_BOUNDS.maxX) / 2
      const centerZ = (LAB_BOUNDS.minZ + LAB_BOUNDS.maxZ) / 2
      const toCenterX = centerX - router.x
      const toCenterZ = centerZ - router.z
      const len = Math.hypot(toCenterX, toCenterZ) || 1
      laptop = clampPointToLab({
        x: router.x + (toCenterX / len) * DISTANCE_MIN,
        z: router.z + (toCenterZ / len) * DISTANCE_MIN,
      })
    }
  } else if (distance > DISTANCE_MAX) {
    const k = DISTANCE_MAX / distance
    laptop = clampPointToLab({ x: router.x + dx * k, z: router.z + dz * k })
  }

  const microwave = clampPointToLab(layout.microwave)
  return { router, laptop, microwave }
}

export function layoutDistance(layout: LabLayout): number {
  return clampDistance(Math.hypot(layout.laptop.x - layout.router.x, layout.laptop.z - layout.router.z))
}

export function nearestPresetPosition(distance: number, microwave: Vec2): MicrowavePosition {
  const d = clampDistance(distance)
  let best: MicrowavePosition = 'beside-router'
  let bestDistance = Number.POSITIVE_INFINITY
  for (const option of POSITION_OPTIONS) {
    const preset = microwavePosition(d, option.value)
    const delta = Math.hypot(preset.x - microwave.x, preset.z - microwave.z)
    if (delta < bestDistance) {
      bestDistance = delta
      best = option.value
    }
  }
  return best
}

export function isPresetLayout(layout: LabLayout, distance: number, position: MicrowavePosition): boolean {
  const canonical = defaultLayout(distance, position)
  const close = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.z - b.z) < 0.03
  return close(layout.router, canonical.router) && close(layout.laptop, canonical.laptop) && close(layout.microwave, canonical.microwave)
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
  return geometryFromPositions(router, laptop, microwave)
}

export function geometryFromPositions(router: Vec2, laptop: Vec2, microwave: Vec2): LabGeometry {
  return {
    router,
    laptop,
    microwave,
    r: Math.hypot(microwave.x - laptop.x, microwave.z - laptop.z),
    s: Math.hypot(microwave.x - router.x, microwave.z - router.z),
    p: pointToSegment(microwave.x, microwave.z, router, laptop),
  }
}

/** Geometry built directly from the shared device coordinates. */
export function geometryFromLayout(layout: LabLayout): LabGeometry {
  return geometryFromPositions(layout.router, layout.laptop, layout.microwave)
}

/** T_off(d) = max(8, 72 / (1 + 0.18 · (d − 1)^1.6)) — Mbit/s. */
export function baselineThroughput(distance: number): number {
  const d = clampDistance(distance)
  return Math.max(8, 72 / (1 + 0.18 * Math.pow(d - 1, 1.6)))
}

/**
 * Directionally calibrated to published research (illustrative, NOT measured):
 * Mahanti et al. (2010): zero data throughput at close distance, still ~25%
 * degradation at 25 m. Wi-Fi Planet: >85% drop with the oven ~0.3 m away,
 * ~75% at ~2.4 m. Manohar (2010): 54 → 24 Mb/s with the oven on (~56% drop).
 * So severity is dominated by the nearest device distance and by proximity
 * to the signal path, and decays gradually — never switching off abruptly.
 * I = clamp(0.85·e^(−min(r,s)/1.6) + 0.35·e^(−p/0.9), 0, 1).
 */
export const CALIBRATION_NOTE =
  'الأرقام معايرة اتجاهيًا على أبحاث منشورة (Mahanti: صفر عند القرب و25% عند 25م؛ Wi-Fi Planet: أكثر من 85% انخفاضًا عند القرب؛ Manohar: 54←24) — محاكاة توضيحية وليست قياسات حقيقية.'
export function interferenceFactor(geometry: Pick<LabGeometry, 'r' | 's' | 'p'>): number {
  const nearest = Math.min(geometry.r, geometry.s)
  const raw = 0.85 * Math.exp(-nearest / 1.6) + 0.35 * Math.exp(-geometry.p / 0.9)
  return Math.min(1, Math.max(0, raw))
}

/** T_on = max(0.1, T_off · (1 − 0.98 · I)) — Mbit/s; near-zero when very close, as published. */
export function microwaveThroughput(baseline: number, interference: number): number {
  return Math.max(0.1, baseline * (1 - 0.98 * interference))
}

export type SignalStatusKey = 'strong' | 'medium' | 'weak' | 'near-zero'
export const SIGNAL_STATUS: Record<SignalStatusKey, { label: string; bars: number }> = {
  strong: { label: 'قوية', bars: 4 },
  medium: { label: 'متوسطة', bars: 3 },
  weak: { label: 'ضعيفة', bars: 2 },
  'near-zero': { label: 'شبه منعدمة', bars: 1 },
}
/** Status from simulated throughput + drop vs baseline (illustrative). */
export function signalStatus(throughput: number, baseline: number): SignalStatusKey {
  const dropPct = baseline > 0 ? ((baseline - throughput) / baseline) * 100 : 0
  if (throughput < 5 || dropPct >= 75) return 'near-zero'
  if (throughput < 18) return 'weak'
  if (throughput < 40) return 'medium'
  return 'strong'
}

/* ------------------------------------------------------------------ */
/* Estimated Wi-Fi signal strength model (independent from Mbit/s)    */
/* ------------------------------------------------------------------ */

/**
 * RSSI_estimated(d) = RSSI_ref − 10·n·log10(d / d_ref) − Interference_loss
 * Every constant here is an illustrative educational assumption, NOT a
 * calibrated measurement. The model never uses throughput as an input.
 */
export const SIGNAL_MODEL = {
  referenceDbm: -32,
  referenceDistance: 1,
  pathLossExponent: 3,
  interferenceLossDb: 6,
  fadingComponents: [
    { amplitudeDb: 0.5, periodSeconds: 3.4 },
    { amplitudeDb: 0.3, periodSeconds: 1.9 },
  ],
  fadingMaxDb: 0.8,
} as const

export const SIGNAL_MODEL_LABEL = 'قوة إشارة تقديرية من النموذج التعليمي'
export const SIGNAL_SOURCE_LABEL = 'ليست قراءة فعلية من كرت الشبكة.'
export const HEATMAP_DISCLAIMER =
  'خريطة توضيحية مبنية على النموذج الرياضي، وليست قياسًا فعليًا للمجال الكهرومغناطيسي.'

export function pathLossDb(distance: number): number {
  const d = Math.max(0.25, distance)
  return 10 * SIGNAL_MODEL.pathLossExponent * Math.log10(d / SIGNAL_MODEL.referenceDistance)
}

export function interferenceLossDb(interference: number, microwaveOn: boolean): number {
  if (!microwaveOn) return 0
  return SIGNAL_MODEL.interferenceLossDb * Math.min(1, Math.max(0, interference))
}

export function computeSignalModel(distance: number, interference: number, microwaveOn: boolean): SignalModelResult {
  const pathLoss = pathLossDb(distance)
  const loss = interferenceLossDb(interference, microwaveOn)
  return {
    distance,
    referenceDbm: SIGNAL_MODEL.referenceDbm,
    pathLossDb: pathLoss,
    interferenceLossDb: loss,
    estimateDbm: SIGNAL_MODEL.referenceDbm - pathLoss - loss,
    interference,
    microwaveOn,
  }
}

/**
 * Documented deterministic multipath-fading term (dB) as a function of
 * simulated time. It is part of the educational signal model, not random noise.
 */
export function signalFadingDb(second: number): number {
  return SIGNAL_MODEL.fadingComponents.reduce(
    (sum, component) => sum + component.amplitudeDb * Math.sin((2 * Math.PI * second) / component.periodSeconds),
    0,
  )
}

/** Live signal reading = model estimate + documented fading term. */
export function signalReadingDbm(estimateDbm: number, second: number): { reading: number; fadingDb: number } {
  const fadingDb = signalFadingDb(second)
  return { reading: estimateDbm + fadingDb, fadingDb }
}

export type SignalLevelKey = 'excellent' | 'good' | 'fair' | 'weak' | 'poor'

export const SIGNAL_LEVELS: Record<SignalLevelKey, { label: string; bars: number }> = {
  excellent: { label: 'ممتازة', bars: 5 },
  good: { label: 'جيدة', bars: 4 },
  fair: { label: 'مقبولة', bars: 3 },
  weak: { label: 'ضعيفة', bars: 2 },
  poor: { label: 'سيئة', bars: 1 },
}

export function signalLevel(dbm: number): SignalLevelKey {
  if (dbm >= -50) return 'excellent'
  if (dbm >= -60) return 'good'
  if (dbm >= -70) return 'fair'
  if (dbm >= -80) return 'weak'
  return 'poor'
}

/* ------------------------------------------------------------------ */
/* Model metrics                                                      */
/* ------------------------------------------------------------------ */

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
    signal: computeSignalModel(distance, interference, config.microwaveOn),
  }
}

export function computeMetricsFromLayout(
  config: Pick<ExperimentConfig, 'microwaveOn'>,
  layout: LabLayout,
): SimulationMetrics {
  const geometry = geometryFromLayout(layout)
  const distance = layoutDistance(layout)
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
    signal: computeSignalModel(distance, interference, config.microwaveOn),
  }
}

/**
 * Illustrative spatial version of the interference kernel used by the map.
 * The receiver is evaluated at (x, z): the first term uses the distance from
 * the microwave to that point, the `s` term is the fixed microwave→router
 * distance, and the `p` term uses the microwave distance to the router→receiver
 * segment. At the laptop position this reproduces the main interference
 * factor I exactly (r = microwave→laptop, s = microwave→router, p = microwave→router–laptop segment).
 */
export function interferenceFieldAt(layout: LabLayout, x: number, z: number, microwaveOn: boolean): number {
  if (!microwaveOn) return 0
  const { router, microwave } = layout
  const r = Math.hypot(x - microwave.x, z - microwave.z)
  const s = Math.hypot(microwave.x - router.x, microwave.z - router.z)
  const p = pointToSegment(microwave.x, microwave.z, router, { x, z })
  const raw = 0.85 * Math.exp(-Math.min(r, s) / 1.6) + 0.35 * Math.exp(-p / 0.9)
  return Math.min(1, Math.max(0, raw))
}

/* ------------------------------------------------------------------ */
/* Simulated readings                                                 */
/* ------------------------------------------------------------------ */

/** ±6% random variation, applied only to simulated terminal samples. */
export function noisyThroughput(expected: number, random = Math.random): number {
  const variation = (random() * 2 - 1) * 0.06
  return Math.max(0.1, expected * (1 + variation))
}

/** Transfer in MBytes for an interval: Mbit/s × seconds ÷ 8 (decimal units). */
export function transferMBytes(throughput: number, seconds: number): number {
  return (throughput * seconds) / 8
}

export const EMPTY_STATS: RunStats = { initial: null, final: null, min: null, max: null, avg: null }

export function computeStats(values: number[]): RunStats {
  const clean = values.filter((value) => Number.isFinite(value))
  if (clean.length === 0) return { ...EMPTY_STATS }
  let sum = 0
  let min = clean[0]
  let max = clean[0]
  for (const value of clean) {
    sum += value
    if (value < min) min = value
    if (value > max) max = value
  }
  return {
    initial: clean[0],
    final: clean[clean.length - 1],
    min,
    max,
    avg: sum / clean.length,
  }
}

/* ------------------------------------------------------------------ */
/* Curve helpers used by existing charts                             */
/* ------------------------------------------------------------------ */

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
