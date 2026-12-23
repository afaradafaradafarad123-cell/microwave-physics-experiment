export type MicrowavePosition = 'beside-router' | 'between' | 'beside-laptop' | 'away'

export type ExperimentStatus = 'idle' | 'countdown' | 'running' | 'paused' | 'done'

export type QualityProfile = 'low' | 'balanced' | 'high'

export type CameraPreset = 'overview' | 'router' | 'laptop' | 'microwave' | 'top'

export type DeviceId = 'router' | 'laptop' | 'microwave'

export type StageView = '3d' | '2d'

export interface Vec2 {
  x: number
  z: number
}

/** Shared spatial system for the 2D map, the 3D laboratory and the model. */
export interface LabLayout {
  router: Vec2
  laptop: Vec2
  microwave: Vec2
}

export interface ExperimentConfig {
  /** Router-to-laptop distance in metres (independent variable). */
  distance: number
  /** Microwave oven switched off / on. */
  microwaveOn: boolean
  position: MicrowavePosition
  /** Simulated test duration in seconds. */
  duration: number
}

export interface LabGeometry {
  router: Vec2
  laptop: Vec2
  microwave: Vec2
  /** Distance from microwave to laptop (m). */
  r: number
  /** Distance from microwave to router (m). */
  s: number
  /** Shortest distance from microwave to the router–laptop segment (m). */
  p: number
}

export interface SignalModelResult {
  distance: number
  referenceDbm: number
  /** Positive path-loss term 10·n·log10(d / d_ref), dB. */
  pathLossDb: number
  /** Extra estimated loss caused by the microwave, dB. */
  interferenceLossDb: number
  /** RSSI_estimated before the documented fading term, dBm. */
  estimateDbm: number
  interference: number
  microwaveOn: boolean
}

export interface SimulationMetrics {
  distance: number
  /** Baseline throughput with the microwave OFF, Mbit/s. */
  baseline: number
  /** Throughput for the current microwave state, Mbit/s. */
  throughput: number
  /** Illustrative interference factor I, 0..1. */
  interference: number
  /** Relative reduction compared with the OFF baseline, in percent. */
  degradationPct: number
  geometry: LabGeometry
  /** Independent estimated signal-strength model (dBm). Never derived from Mbit/s. */
  signal: SignalModelResult
}

export interface TerminalSample {
  /** Simulated interval index, seconds. */
  second: number
  /** Interval throughput in Mbit/s (includes ±6% simulated variation). */
  throughput: number
  /** Transfer in MBytes for this 1-second interval: Mbit/s × 1 s ÷ 8. */
  transferMB: number
  cumulativeMB: number
  /** Estimated RSSI reading (model estimate + documented fading term), dBm. */
  rssi: number
  /** Documented fading term applied to the estimate, dB. */
  fadingDb: number
}

export interface RunStats {
  initial: number | null
  final: number | null
  min: number | null
  max: number | null
  avg: number | null
}

export interface ScenarioOutput {
  id: string
  name: string
  createdAt: string
  source: 'simulated' | 'saved' | 'live'
  config: ExperimentConfig
  layout: LabLayout
  metrics: SimulationMetrics
  samples: TerminalSample[]
  throughputHistory: number[]
  signalHistory: number[]
  throughputStats: RunStats
  signalStats: RunStats
  signalEstimate: number
  legacy?: boolean
}

export interface SavedScenario {
  id: string
  name: string
  createdAt: string
  distance: number
  microwaveOn: boolean
  position: MicrowavePosition
  duration: number
  /** Model throughput for the saved settings, Mbit/s. */
  throughput: number
  /** Mean of the simulated readings, Mbit/s. */
  observedThroughput: number
  baseline: number
  interference: number
  layout: LabLayout
  throughputHistory: number[]
  signalHistory: number[]
  signalEstimate: number
  throughputStats: RunStats
  signalStats: RunStats
  /** True for records migrated from schema v1 (no stored timeline). */
  legacy?: boolean
  label: string
  schemaVersion: 2
}
