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
  ExperimentConfig,
  ExperimentStatus,
  MicrowavePosition,
  SavedScenario,
  TerminalSample,
} from '@/types/experiment'
import {
  SIMULATION_LABEL,
  clampDistance,
  computeMetrics,
  noisyThroughput,
  transferMBytes,
} from '@/lib/simulation'
import {
  createScenarioId,
  isStorageAvailable,
  loadHistory,
  persistHistory,
  savedScenarioSchema,
} from '@/lib/storage'

const COUNTDOWN_START = 3
const COUNTDOWN_STEP_MS = 480
const SIMULATED_SECOND_MS = 420

interface RunState {
  elapsed: number
  samples: TerminalSample[]
  cumulativeMB: number
}

const EMPTY_RUN: RunState = { elapsed: 0, samples: [], cumulativeMB: 0 }

const DEFAULT_CONFIG: ExperimentConfig = {
  distance: 3,
  microwaveOn: true,
  position: 'beside-router',
  duration: 10,
}

export interface ExperimentContextValue {
  config: ExperimentConfig
  metrics: ReturnType<typeof computeMetrics>
  status: ExperimentStatus
  countdown: number
  elapsed: number
  progress: number
  samples: TerminalSample[]
  observedMean: number | null
  setDistance: (distance: number) => void
  setMicrowaveOn: (on: boolean) => void
  setPosition: (position: MicrowavePosition) => void
  setDuration: (duration: number) => void
  start: () => void
  pause: () => void
  reset: () => void
  history: SavedScenario[]
  storageAvailable: boolean
  saveScenario: (name: string) => SavedScenario | null
  deleteScenario: (id: string) => void
  replayScenario: (scenario: SavedScenario) => void
  compareIds: string[]
  toggleCompare: (id: string) => void
  clearCompare: () => void
}

const ExperimentContext = createContext<ExperimentContextValue | null>(null)

export function ExperimentProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ExperimentConfig>(DEFAULT_CONFIG)
  const configRef = useRef(config)
  const [status, setStatus] = useState<ExperimentStatus>('idle')
  const statusRef = useRef(status)
  const [countdown, setCountdown] = useState(COUNTDOWN_START)
  const [run, setRun] = useState<RunState>(EMPTY_RUN)
  const [history, setHistory] = useState<SavedScenario[]>([])
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [compareIds, setCompareIds] = useState<string[]>([])

  useEffect(() => {
    statusRef.current = status
  }, [status])

  useEffect(() => {
    setStorageAvailable(isStorageAvailable())
    setHistory(loadHistory())
  }, [])

  const metrics = useMemo(() => computeMetrics(config), [config])

  const updateConfig = useCallback((patch: Partial<ExperimentConfig>) => {
    const next = { ...configRef.current, ...patch }
    if (patch.distance !== undefined) next.distance = clampDistance(patch.distance)
    if (patch.duration !== undefined) next.duration = Math.min(30, Math.max(3, Math.round(patch.duration)))
    configRef.current = next
    setConfig(next)
    // A running test always reflects a single fixed configuration.
    if (statusRef.current !== 'idle') {
      setStatus('idle')
      setCountdown(COUNTDOWN_START)
      setRun(EMPTY_RUN)
    }
  }, [])

  const setDistance = useCallback((distance: number) => updateConfig({ distance }), [updateConfig])
  const setMicrowaveOn = useCallback((on: boolean) => updateConfig({ microwaveOn: on }), [updateConfig])
  const setPosition = useCallback(
    (position: MicrowavePosition) => updateConfig({ position }),
    [updateConfig],
  )
  const setDuration = useCallback((duration: number) => updateConfig({ duration }), [updateConfig])

  const start = useCallback(() => {
    if (statusRef.current === 'paused') {
      setStatus('running')
      return
    }
    setRun(EMPTY_RUN)
    setCountdown(COUNTDOWN_START)
    setStatus('countdown')
  }, [])

  const pause = useCallback(() => {
    if (statusRef.current === 'running') setStatus('paused')
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setCountdown(COUNTDOWN_START)
    setRun(EMPTY_RUN)
  }, [])

  useEffect(() => {
    if (status !== 'countdown') return
    const timer = window.setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1)
      } else {
        setCountdown(0)
        setStatus('running')
      }
    }, COUNTDOWN_STEP_MS)
    return () => window.clearTimeout(timer)
  }, [status, countdown])

  useEffect(() => {
    if (status !== 'running') return

    const timer = window.setInterval(() => {
      const duration = configRef.current.duration
      setRun((previous) => {
        if (previous.elapsed >= duration) return previous
        const expected = computeMetrics(configRef.current).throughput
        const value = noisyThroughput(expected)
        const transferMB = transferMBytes(value, 1)
        const sample: TerminalSample = {
          second: previous.elapsed + 1,
          throughput: value,
          transferMB,
          cumulativeMB: previous.cumulativeMB + transferMB,
        }
        return {
          elapsed: previous.elapsed + 1,
          samples: [...previous.samples, sample],
          cumulativeMB: previous.cumulativeMB + transferMB,
        }
      })
    }, SIMULATED_SECOND_MS)

    return () => window.clearInterval(timer)
  }, [status])

  useEffect(() => {
    if (status === 'running' && run.elapsed >= config.duration) {
      setStatus('done')
    }
  }, [status, run.elapsed, config.duration])

  const observedMean = useMemo(() => {
    if (run.samples.length === 0) return null
    return run.samples.reduce((sum, item) => sum + item.throughput, 0) / run.samples.length
  }, [run.samples])

  const saveScenario = useCallback(
    (rawName: string): SavedScenario | null => {
      const name = rawName.trim()
      if (!name) return null
      const current = computeMetrics(configRef.current)
      const candidate: SavedScenario = {
        id: createScenarioId(),
        name: name.slice(0, 60),
        createdAt: new Date().toISOString(),
        distance: current.distance,
        microwaveOn: configRef.current.microwaveOn,
        position: configRef.current.position,
        duration: configRef.current.duration,
        throughput: current.throughput,
        observedThroughput: observedMean ?? current.throughput,
        baseline: current.baseline,
        interference: current.interference,
        label: SIMULATION_LABEL,
        schemaVersion: 1,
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
    [observedMean],
  )

  const deleteScenario = useCallback((id: string) => {
    setHistory((previous) => {
      const next = previous.filter((item) => item.id !== id)
      persistHistory(next)
      return next
    })
    setCompareIds((previous) => previous.filter((item) => item !== id))
  }, [])

  const replayScenario = useCallback((scenario: SavedScenario) => {
    const nextConfig: ExperimentConfig = {
      distance: clampDistance(scenario.distance),
      microwaveOn: scenario.microwaveOn,
      position: scenario.position,
      duration: scenario.duration,
    }
    configRef.current = nextConfig
    setConfig(nextConfig)
    setRun(EMPTY_RUN)
    setCountdown(COUNTDOWN_START)
    setStatus('countdown')
  }, [])

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((previous) => {
      if (previous.includes(id)) return previous.filter((item) => item !== id)
      if (previous.length >= 2) return [previous[1], id]
      return [...previous, id]
    })
  }, [])

  const clearCompare = useCallback(() => setCompareIds([]), [])

  const progress = status === 'done' ? 1 : Math.min(1, run.elapsed / config.duration)

  const value: ExperimentContextValue = {
    config,
    metrics,
    status,
    countdown,
    elapsed: run.elapsed,
    progress,
    samples: run.samples,
    observedMean,
    setDistance,
    setMicrowaveOn,
    setPosition,
    setDuration,
    start,
    pause,
    reset,
    history,
    storageAvailable,
    saveScenario,
    deleteScenario,
    replayScenario,
    compareIds,
    toggleCompare,
    clearCompare,
  }

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>
}

export function useExperiment(): ExperimentContextValue {
  const context = useContext(ExperimentContext)
  if (!context) throw new Error('useExperiment must be used inside ExperimentProvider')
  return context
}
