import type { CameraPreset } from '@/types/experiment'

export const LAB_FULLSCREEN_EVENT = 'wifi-lab:toggle-fullscreen'
export const LAB_PRESET_EVENT = 'wifi-lab:camera-preset'
export const LAB_TOUR_PROGRESS_EVENT = 'wifi-lab:camera-tour-progress'

/** Shared waypoint order for the ScrollTrigger 3D camera tour. */
export const LAB_TOUR_PRESETS: readonly CameraPreset[] = ['router', 'laptop', 'top', 'microwave', 'overview']

export interface LabPresetDetail {
  preset: CameraPreset
}

export interface LabTourProgressDetail {
  /** Normalized progress across the scroll tour (0..1). */
  progress: number
  /** True while the ScrollTrigger tour range is actively scrubbing. */
  active: boolean
}

/** Keyboard shortcut bridge so the global "F" key can toggle the 3D stage. */
export function requestFullscreenToggle(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(LAB_FULLSCREEN_EVENT))
}

/** Scroll-story bridge: asks the 3D stage to move to a camera preset. */
export function requestLabPreset(preset: CameraPreset): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<LabPresetDetail>(LAB_PRESET_EVENT, { detail: { preset } }))
}

/** ScrollTrigger bridge: streams scrubbed tour progress (0..1) to the 3D camera rig without React re-renders. */
export function emitLabTourProgress(progress: number, active: boolean): void {
  if (typeof window === 'undefined') return
  const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0
  window.dispatchEvent(new CustomEvent<LabTourProgressDetail>(LAB_TOUR_PROGRESS_EVENT, { detail: { progress: clamped, active } }))
}
