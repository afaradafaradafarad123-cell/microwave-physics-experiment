'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  DeviceId,
  ExperimentConfig,
  ExperimentStatus,
  LabLayout,
  MicrowavePosition,
  RunStats,
  SavedScenario,
  ScenarioOutput,
  SimulationMetrics,
  TerminalSample,
  Vec2,
} from '@/types/experiment'
import {
  DURATION_MAX,
  DURATION_MIN,
  EMPTY_STATS,
  POSITION_LABEL,
  SIMULATION_LABEL,
  clampDistance,
  computeMetricsFromLayout,
  computeStats,
  defaultLayout,
  isPresetLayout,
  layoutDistance,
  nearestPresetPosition,
  noisyThroughput,
  normalizeLayout,
  signalReadingDbm,
  transferMBytes,
} from '@/lib/simulation'
import {
  createScenarioId,
  isStorageAvailable,
  loadHistory,
  persistHistory,
  savedScenarioSchema,
} from '@/lib/storage'
import { buildOutputFromRun } from '@/lib/scenario'

const COUNTDOWN_START = 3
const COUNTDOWN_STEP_MS = 480
/** Simulated second interval (ms): inside the 250–500 ms live-update window. */
export const SIMULATED_SECOND_MS = 420

interface RunState {
  elapsed: number
  samples: TerminalSample[]
  cumulativeMB: number
}

interface RunSnapshot {
  config: ExperimentConfig
  layout: LabLayout
  metrics: SimulationMetrics
}

const EMPTY_RUN: RunState = { elapsed: 0, samples: [], cumulativeMB: 0 }

const DEFAULT_CONFIG: ExperimentConfig = {
  distance: 3,
  microwaveOn: true,
  position: 'beside-router',
  duration: 10,
}

export interface ComparisonSeed {
  output: ScenarioOutput
  nonce: number
}

export interface ExperimentContextValue {
  config: ExperimentConfig
  layout: LabLayout
  metrics: SimulationMetrics
  status: ExperimentStatus
  countdown: number
  elapsed: number
  progress: number
  samples: TerminalSample[]
  observedMean: number | null
  throughputStats: RunStats
  signalStats: RunStats
  signalEstimate: number
  liveSignal: number
  liveSignalFading: number
  liveThroughput: number
  setDistance: (distance: number) => void
  setMicrowaveOn: (on: boolean) => void
  setPosition: (position: MicrowavePosition) => void
  setDuration: (duration: number) => void
  setDevicePosition: (device: DeviceId, position: Vec2) => void
  resetLayout: () => void
  isCustomLayout: boolean
  positionLabel: string
  start: () => void
  pause: () => void
  reset: () => void
  history: SavedScenario[]
  storageAvailable: boolean
  saveScenario: (name: string) => SavedScenario | null
  deleteScenario: (id: string) => void
  renameScenario: (id: string, name: string) => boolean
  rerunScenario: (scenario: SavedScenario) => void
  compareIds: string[]
  toggleCompare: (id: string) => void
  clearCompare: () => void
  resultsOpen: boolean
  openResults: () => void
  closeResults: () => void
  runNumber: number
  completedAt: string | null
  buildCurrentOutput: () => ScenarioOutput
  comparisonSeed: ComparisonSeed | null
  sendCurrentToComparison: () => void
  clearComparisonSeed: () => void
}

const ExperimentContext = createContext<ExperimentContextValue | null>(null)

export function ExperimentProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ExperimentConfig>(DEFAULT_CONFIG)
  const configRef = useRef(config)
  const [layout, setLayout] = useState<LabLayout>(() => defaultLayout(DEFAULT_CONFIG.distance, DEFAULT_CONFIG.position))
  const layoutRef = useRef(layout)
  const [customLayout, setCustomLayout] = useState(false)
  const customLayoutRef = useRef(false)

  const [status, setStatusState] = useState<ExperimentStatus>('idle')
  const statusRef = useRef<ExperimentStatus>('idle')
  const [countdown, setCountdown] = useState(COUNTDOWN_START)
  const [run, setRun] = useState<RunState>(EMPTY_RUN)
  const runSnapshotRef = useRef<RunSnapshot | null>(null)

  const [history, setHistory] = useState<SavedScenario[]>([])
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [compareIds, setCompareIds] = useState<string[]>([])

  const [resultsOpen, setResultsOpen] = useState(false)
  const [runNumber, setRunNumber] = useState(0)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const [comparisonSeed, setComparisonSeed] = useState<ComparisonSeed | null>(null)

  const setStatusBoth = useCallback((next: ExperimentStatus) => {
    statusRef.current = next
    setStatusState(next)
  }, [])

  useEffect(() => {
    setStorageAvailable(isStorageAvailable())
    setHistory(loadHistory())
  }, [])

  const metrics = useMemo(() => computeMetricsFromLayout(config, layout), [config, layout])

  const clearRunState = useCallback(() => {
    setRun(EMPTY_RUN)
    setCountdown(COUNTDOWN_START)
    setCompletedAt(null)
    setResultsOpen(false)
  }, [])

  const applyConfig = useCallback(
    (nextConfig: ExperimentConfig, nextLayout: LabLayout, custom: boolean) => {
      configRef.current = nextConfig
      layoutRef.current = nextLayout
      customLayoutRef.current = custom
      setConfig(nextConfig)
      setLayout(nextLayout)
      setCustomLayout(custom)
      // A running test always reflects a single fixed configuration.
      if (statusRef.current !== 'idle') {
        setStatusBoth('idle')
        clearRunState()
      }
    },
    [clearRunState, setStatusBoth],
  )

  const setDistance = useCallback(
    (distance: number) => {
      const current = configRef.current
      const d = clampDistance(distance)
      applyConfig({ ...current, distance: d }, defaultLayout(d, current.position), false)
    },
    [applyConfig],
  )

  const setPosition = useCallback(
    (position: MicrowavePosition) => {
      const current = configRef.current
      applyConfig({ ...current, position }, defaultLayout(current.distance, position), false)
    },
    [applyConfig],
  )

  const setMicrowaveOn = useCallback(
    (on: boolean) => {
      applyConfig({ ...configRef.current, microwaveOn: on }, layoutRef.current, customLayoutRef.current)
    },
    [applyConfig],
  )

  const setDuration = useCallback(
    (duration: number) => {
      const current = configRef.current
      const next = Math.min(DURATION_MAX, Math.max(DURATION_MIN, Math.round(duration)))
      applyConfig({ ...current, duration: next }, layoutRef.current, customLayoutRef.current)
    },
    [applyConfig],
  )

  const setDevicePosition = useCallback(
    (device: DeviceId, position: Vec2) => {
      const current = layoutRef.current
      const raw: LabLayout =
        device === 'router'
          ? { ...current, router: position }
          : device === 'laptop'
            ? { ...current, laptop: position }
            : { ...current, microwave: position }
      const next = normalizeLayout(raw)
      const distance = layoutDistance(next)
      const nearest = nearestPresetPosition(distance, next.microwave)
      const preset = isPresetLayout(next, distance, nearest)
      const currentConfig = configRef.current
      const nextConfig: ExperimentConfig = {
        ...currentConfig,
        distance,
        position: preset ? nearest : currentConfig.position,
      }
      applyConfig(nextConfig, next, !preset)
    },
    [applyConfig],
  )

  const resetLayout = useCallback(() => {
    const current = configRef.current
    applyConfig(current, defaultLayout(current.distance, current.position), false)
  }, [applyConfig])

  const start = useCallback(() => {
    const currentStatus = statusRef.current
    if (currentStatus === 'countdown' || currentStatus === 'running') return
    if (currentStatus === 'paused') {
      setStatusBoth('running')
      return
    }
    const snapshotConfig = configRef.current
    const snapshotLayout = layoutRef.current
    runSnapshotRef.current = {
      config: snapshotConfig,
      layout: snapshotLayout,
      metrics: computeMetricsFromLayout(snapshotConfig, snapshotLayout),
    }
    setRun(EMPTY_RUN)
    setCountdown(COUNTDOWN_START)
    setCompletedAt(null)
    setResultsOpen(false)
    setRunNumber((value) => value + 1)
    setStatusBoth('countdown')
  }, [setStatusBoth])

  const pause = useCallback(() => {
    if (statusRef.current === 'running') setStatusBoth('paused')
  }, [setStatusBoth])

  const reset = useCallback(() => {
    setStatusBoth('idle')
    setRun(EMPTY_RUN)
    setCountdown(COUNTDOWN_START)
    setCompletedAt(null)
    setResultsOpen(false)
  }, [setStatusBoth])

  useEffect(() => {
    if (status !== 'countdown') return
    const timer = window.setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1)
      } else {
        setCountdown(0)
        setStatusBoth('running')
      }
    }, COUNTDOWN_STEP_MS)
    return () => window.clearTimeout(timer)
  }, [status, countdown, setStatusBoth])

  useEffect(() => {
    if (status !== 'running') return

    const timer = window.setInterval(() => {
      const snapshot = runSnapshotRef.current
      if (!snapshot) return
      const { config: runConfig, metrics: runMetrics } = snapshot
      setRun((previous) => {
        if (previous.elapsed >= runConfig.duration) return previous
        const second = previous.elapsed + 1
        const throughput = noisyThroughput(runMetrics.throughput)
        const transferMB = transferMBytes(throughput, 1)
        const { reading, fadingDb } = signalReadingDbm(runMetrics.signal.estimateDbm, second)
        const sample: TerminalSample = {
          second,
          throughput,
          transferMB,
          cumulativeMB: previous.cumulativeMB + transferMB,
          rssi: reading,
          fadingDb,
        }
        return {
          elapsed: second,
          samples: [...previous.samples, sample],
          cumulativeMB: previous.cumulativeMB + transferMB,
        }
      })
    }, SIMULATED_SECOND_MS)

    return () => window.clearInterval(timer)
  }, [status])

  useEffect(() => {
    if (status !== 'running') return
    const duration = runSnapshotRef.current?.config.duration ?? config.duration
    if (run.elapsed >= duration) {
      setStatusBoth('done')
      setCompletedAt(new Date().toISOString())
      setResultsOpen(true)
    }
  }, [status, run.elapsed, config.duration, setStatusBoth])

  const throughputStats = useMemo(
    () => (run.samples.length > 0 ? computeStats(run.samples.map((sample) => sample.throughput)) : { ...EMPTY_STATS }),
    [run.samples],
  )

  const signalStats = useMemo(
    () => (run.samples.length > 0 ? computeStats(run.samples.map((sample) => sample.rssi)) : { ...EMPTY_STATS }),
    [run.samples],
  )

  const observedMean = throughputStats.avg

  const liveSignal = run.samples.length > 0 ? run.samples[run.samples.length - 1].rssi : metrics.signal.estimateDbm
  const liveSignalFading = run.samples.length > 0 ? run.samples[run.samples.length - 1].fadingDb : 0
  const liveThroughput = run.samples.length > 0 ? run.samples[run.samples.length - 1].throughput : metrics.throughput

  const saveScenario = useCallback(
    (rawName: string): SavedScenario | null => {
      const name = rawName.trim()
      if (!name) return null
      const currentConfig = configRef.current
      const currentLayout = layoutRef.current
      const met = computeMetricsFromLayout(currentConfig, currentLayout)
      const samplesNow = run.samples
      const throughputHistory = samplesNow.map((sample) => Number(sample.throughput.toFixed(4)))
      const signalHistory = samplesNow.map((sample) => Number(sample.rssi.toFixed(4)))
      const tStats = computeStats(throughputHistory)
      const sStats = computeStats(signalHistory)
      const nearest = nearestPresetPosition(met.distance, currentLayout.microwave)
      const candidate: SavedScenario = {
        id: createScenarioId(),
        name: name.slice(0, 60),
        createdAt: new Date().toISOString(),
        distance: Number(met.distance.toFixed(2)),
        microwaveOn: currentConfig.microwaveOn,
        position: nearest,
        duration: currentConfig.duration,
        throughput: met.throughput,
        observedThroughput: tStats.avg ?? met.throughput,
        baseline: met.baseline,
        interference: met.interference,
        layout: {
          router: { ...currentLayout.router },
          laptop: { ...currentLayout.laptop },
          microwave: { ...currentLayout.microwave },
        },
        throughputHistory,
        signalHistory,
        signalEstimate: Number(met.signal.estimateDbm.toFixed(3)),
        throughputStats: tStats,
        signalStats: sStats,
        label: SIMULATION_LABEL,
        schemaVersion: 2,
      }
      const parsed = savedScenarioSchema.safeParse(candidate)
      if (!parsed.success) return null
      setHistory((previous) => {
        const next = [parsed.data, ...previous].slice(0, 60)
        if (!persistHistory(next)) setStorageAvailable(false)
        return next
      })
      return parsed.data
    },
    [run.samples],
  )

  const deleteScenario = useCallback((id: string) => {
    setHistory((previous) => {
      const next = previous.filter((item) => item.id !== id)
      persistHistory(next)
      return next
    })
    setCompareIds((previous) => previous.filter((item) => item !== id))
  }, [])

  const renameScenario = useCallback((id: string, rawName: string): boolean => {
    const name = rawName.trim().slice(0, 60)
    if (!name) return false
    let renamed = false
    setHistory((previous) => {
      const next = previous.map((item) => {
        if (item.id !== id) return item
        renamed = true
        return { ...item, name }
      })
      if (renamed) {
        persistHistory(next)
        setStorageAvailable(isStorageAvailable())
      }
      return next
    })
    return true
  }, [])

  const rerunScenario = useCallback(
    (scenario: SavedScenario) => {
      const safeLayout = scenario.layout
        ? normalizeLayout(scenario.layout)
        : defaultLayout(scenario.distance, scenario.position)
      const distance = layoutDistance(safeLayout)
      const nearest = nearestPresetPosition(distance, safeLayout.microwave)
      const preset = isPresetLayout(safeLayout, distance, nearest)
      const nextConfig: ExperimentConfig = {
        distance: clampDistance(distance),
        microwaveOn: scenario.microwaveOn,
        position: preset ? nearest : scenario.position,
        duration: Math.min(DURATION_MAX, Math.max(DURATION_MIN, Math.round(scenario.duration))),
      }
      applyConfig(nextConfig, safeLayout, !preset)
      runSnapshotRef.current = {
        config: nextConfig,
        layout: safeLayout,
        metrics: computeMetricsFromLayout(nextConfig, safeLayout),
      }
      setRun(EMPTY_RUN)
      setCountdown(COUNTDOWN_START)
      setCompletedAt(null)
      setResultsOpen(false)
      setRunNumber((value) => value + 1)
      setStatusBoth('countdown')
    },
    [applyConfig, setStatusBoth],
  )

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((previous) => {
      if (previous.includes(id)) return previous.filter((item) => item !== id)
      if (previous.length >= 2) return [previous[1], id]
      return [...previous, id]
    })
  }, [])

  const clearCompare = useCallback(() => setCompareIds([]), [])

  const openResults = useCallback(() => {
    if (statusRef.current === 'done') setResultsOpen(true)
  }, [])

  const closeResults = useCallback(() => setResultsOpen(false), [])

  const buildCurrentOutput = useCallback((): ScenarioOutput => {
    const currentConfig = configRef.current
    const currentLayout = layoutRef.current
    const met = computeMetricsFromLayout(currentConfig, currentLayout)
    return buildOutputFromRun({
      name: `تجربة #${runNumber}`,
      config: { ...currentConfig, distance: clampDistance(met.distance) },
      layout: currentLayout,
      metrics: met,
      samples: run.samples,
      source: run.samples.length > 0 ? 'live' : 'simulated',
    })
  }, [run.samples, runNumber])

  const sendCurrentToComparison = useCallback(() => {
    setComparisonSeed({ output: buildCurrentOutput(), nonce: Date.now() })
    setResultsOpen(false)
  }, [buildCurrentOutput])

  const clearComparisonSeed = useCallback(() => setComparisonSeed(null), [])

  const progress = status === 'done' ? 1 : Math.min(1, run.elapsed / config.duration)
  const positionLabel = customLayout ? 'موضع مخصص' : POSITION_LABEL[config.position]

  const value: ExperimentContextValue = {
    config,
    layout,
    metrics,
    status,
    countdown,
    elapsed: run.elapsed,
    progress,
    samples: run.samples,
    observedMean,
    throughputStats,
    signalStats,
    signalEstimate: metrics.signal.estimateDbm,
    liveSignal,
    liveSignalFading,
    liveThroughput,
    setDistance,
    setMicrowaveOn,
    setPosition,
    setDuration,
    setDevicePosition,
    resetLayout,
    isCustomLayout: customLayout,
    positionLabel,
    start,
    pause,
    reset,
    history,
    storageAvailable,
    saveScenario,
    deleteScenario,
    renameScenario,
    rerunScenario,
    compareIds,
    toggleCompare,
    clearCompare,
    resultsOpen,
    openResults,
    closeResults,
    runNumber,
    completedAt,
    buildCurrentOutput,
    comparisonSeed,
    sendCurrentToComparison,
    clearComparisonSeed,
  }

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>
}

export function useExperiment(): ExperimentContextValue {
  const context = useContext(ExperimentContext)
  if (!context) throw new Error('useExperiment must be used inside ExperimentProvider')
  return context
}
