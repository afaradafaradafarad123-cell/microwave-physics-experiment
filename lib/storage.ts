import { z } from 'zod'
import type { SavedScenario } from '@/types/experiment'
import { SIMULATION_LABEL } from '@/lib/simulation'

export const HISTORY_STORAGE_KEY = 'wifi-lab:history:v1'
export const THEME_STORAGE_KEY = 'wifi-lab:theme'
export const QUALITY_STORAGE_KEY = 'wifi-lab:quality'

const positionSchema = z.enum(['beside-router', 'between', 'beside-laptop', 'away'])

export const savedScenarioSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(60),
  createdAt: z.string().min(1),
  distance: z.number().min(1).max(10),
  microwaveOn: z.boolean(),
  position: positionSchema,
  duration: z.number().min(1).max(60),
  throughput: z.number().min(0).max(200),
  observedThroughput: z.number().min(0).max(200),
  baseline: z.number().min(0).max(200),
  interference: z.number().min(0).max(1),
  label: z.literal(SIMULATION_LABEL),
  schemaVersion: z.literal(1),
})

const historySchema = z.array(savedScenarioSchema)

export function createScenarioId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `scenario-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

/** localStorage is optional: every helper degrades gracefully when unavailable. */
function getStore(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    const probe = '__wifi-lab-probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

export function isStorageAvailable(): boolean {
  return getStore() !== null
}

export function loadHistory(): SavedScenario[] {
  const store = getStore()
  if (!store) return []
  try {
    const raw = store.getItem(HISTORY_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    const result = historySchema.safeParse(parsed)
    if (!result.success) return []
    return [...result.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } catch {
    return []
  }
}

export function persistHistory(items: SavedScenario[]): boolean {
  const store = getStore()
  if (!store) return false
  try {
    store.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 60)))
    return true
  } catch {
    return false
  }
}

export function loadPreference<T extends string>(key: string, allowed: readonly T[]): T | null {
  const store = getStore()
  if (!store) return null
  try {
    const value = store.getItem(key)
    return value && (allowed as readonly string[]).includes(value) ? (value as T) : null
  } catch {
    return null
  }
}

export function savePreference(key: string, value: string): void {
  const store = getStore()
  if (!store) return
  try {
    store.setItem(key, value)
  } catch {
    // Preference saving is optional; ignore quota or privacy-mode errors.
  }
}
