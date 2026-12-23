import type { CameraPreset } from '@/types/experiment'

export const LAB_FULLSCREEN_EVENT = 'wifi-lab:toggle-fullscreen'
export const LAB_PRESET_EVENT = 'wifi-lab:camera-preset'

export interface LabPresetDetail {
  preset: CameraPreset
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
