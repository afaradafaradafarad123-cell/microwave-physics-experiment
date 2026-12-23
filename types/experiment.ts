export type MicrowavePosition = 'beside-router' | 'between' | 'beside-laptop' | 'away'

export type ExperimentStatus = 'idle' | 'countdown' | 'running' | 'paused' | 'done'

export type QualityProfile = 'low' | 'balanced' | 'high'

export type CameraPreset = 'overview' | 'router' | 'laptop' | 'microwave' | 'top'

export interface Vec2 {
  x: number
  z: number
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
}

export interface TerminalSample {
  /** Simulated interval index, seconds. */
  second: number
  /** Interval throughput in Mbit/s (includes ±6% variation). */
  throughput: number
  /** Transfer in MBytes for this 1-second interval: Mbit/s × 1 s ÷ 8. */
  transferMB: number
  cumulativeMB: number
}

export interface SavedScenario {
  id: string
  name: string
  createdAt: string
  distance: number
  microwaveOn: boolean
  position: MicrowavePosition
  duration: number
  throughput: number
  observedThroughput: number
  baseline: number
  interference: number
  label: string
  schemaVersion: 1
}
