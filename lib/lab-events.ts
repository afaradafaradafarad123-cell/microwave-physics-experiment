export const LAB_FULLSCREEN_EVENT = 'wifi-lab:toggle-fullscreen'

/** Keyboard shortcut bridge so the global "F" key can toggle the 3D stage. */
export function requestFullscreenToggle(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(LAB_FULLSCREEN_EVENT))
}
