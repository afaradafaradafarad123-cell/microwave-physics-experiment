import type {
  ExperimentConfig,
  LabLayout,
  SavedScenario,
  ScenarioOutput,
  SimulationMetrics,
  TerminalSample,
} from '@/types/experiment'
import {
  POSITION_LABEL,
  clampDistance,
  computeMetricsFromLayout,
  computeStats,
  defaultLayout,
  isPresetLayout,
  normalizeLayout,
  noisyThroughput,
  signalReadingDbm,
  transferMBytes,
} from '@/lib/simulation'

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

export function buildOutputFromRun(input: {
  name: string
  config: ExperimentConfig
  layout: LabLayout
  metrics: SimulationMetrics
  samples: TerminalSample[]
  source: ScenarioOutput['source']
  id?: string
  createdAt?: string
  legacy?: boolean
}): ScenarioOutput {
  const { config, layout, metrics, samples } = input
  const throughputHistory = samples.map((sample) => Number(sample.throughput.toFixed(4)))
  const signalHistory = samples.map((sample) => Number(sample.rssi.toFixed(4)))
  return {
    id: input.id ?? createId('output'),
    name: input.name,
    createdAt: input.createdAt ?? new Date().toISOString(),
    source: input.source,
    config: { ...config },
    layout: { router: { ...layout.router }, laptop: { ...layout.laptop }, microwave: { ...layout.microwave } },
    metrics,
    samples: samples.map((sample) => ({ ...sample })),
    throughputHistory,
    signalHistory,
    throughputStats: computeStats(throughputHistory),
    signalStats: computeStats(signalHistory),
    signalEstimate: metrics.signal.estimateDbm,
    legacy: input.legacy,
  }
}

/**
 * Generates a complete simulated timeline for a scenario using the documented
 * models only (no reused or mixed samples from other experiments).
 */
export function simulateScenarioOutput(
  config: ExperimentConfig,
  layout: LabLayout,
  name: string,
  options: { source?: ScenarioOutput['source']; duration?: number } = {},
): ScenarioOutput {
  const safeLayout = normalizeLayout(layout)
  const duration = Math.min(60, Math.max(1, Math.round(options.duration ?? config.duration)))
  const metrics = computeMetricsFromLayout({ microwaveOn: config.microwaveOn }, safeLayout)
  const samples: TerminalSample[] = []
  let cumulativeMB = 0
  for (let second = 1; second <= duration; second += 1) {
    const throughput = noisyThroughput(metrics.throughput)
    const transferMB = transferMBytes(throughput, 1)
    cumulativeMB += transferMB
    const { reading, fadingDb } = signalReadingDbm(metrics.signal.estimateDbm, second)
    samples.push({
      second,
      throughput,
      transferMB,
      cumulativeMB,
      rssi: reading,
      fadingDb,
    })
  }
  return buildOutputFromRun({
    name,
    config: {
      ...config,
      distance: clampDistance(metrics.distance),
      duration,
    },
    layout: safeLayout,
    metrics,
    samples,
    source: options.source ?? 'simulated',
  })
}

/** Rebuilds a structured output from a stored scenario without generating new data. */
export function outputFromSavedScenario(scenario: SavedScenario): ScenarioOutput {
  const layout = scenario.layout
    ? normalizeLayout(scenario.layout)
    : defaultLayout(scenario.distance, scenario.position)
  const metrics = computeMetricsFromLayout({ microwaveOn: scenario.microwaveOn }, layout)
  const samples: TerminalSample[] = []
  const length = Math.min(scenario.throughputHistory.length, scenario.signalHistory.length)
  let cumulativeMB = 0
  for (let index = 0; index < length; index += 1) {
    const throughput = scenario.throughputHistory[index]
    const rssi = scenario.signalHistory[index]
    const transferMB = transferMBytes(throughput, 1)
    cumulativeMB += transferMB
    samples.push({
      second: index + 1,
      throughput,
      transferMB,
      cumulativeMB,
      rssi,
      fadingDb: rssi - metrics.signal.estimateDbm,
    })
  }
  return {
    id: scenario.id,
    name: scenario.name,
    createdAt: scenario.createdAt,
    source: 'saved',
    config: {
      distance: clampDistance(scenario.distance),
      microwaveOn: scenario.microwaveOn,
      position: scenario.position,
      duration: scenario.duration,
    },
    layout,
    metrics,
    samples,
    throughputHistory: [...scenario.throughputHistory],
    signalHistory: [...scenario.signalHistory],
    throughputStats: scenario.legacy ? { ...scenario.throughputStats } : computeStats(scenario.throughputHistory),
    signalStats: scenario.legacy ? { ...scenario.signalStats } : computeStats(scenario.signalHistory),
    signalEstimate: scenario.signalEstimate,
    legacy: scenario.legacy,
  }
}

export function scenarioPositionLabel(scenario: Pick<SavedScenario, 'layout' | 'distance' | 'position'>): string {
  if (!scenario.layout) return POSITION_LABEL[scenario.position]
  return isPresetLayout(scenario.layout, scenario.distance, scenario.position)
    ? POSITION_LABEL[scenario.position]
    : 'موضع مخصص'
}
