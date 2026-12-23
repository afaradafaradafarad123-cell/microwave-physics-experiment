import { z } from 'zod'
import type { SavedScenario } from '@/types/experiment'
import {
  EMPTY_STATS,
  SIMULATION_LABEL,
  computeMetricsFromLayout,
  defaultLayout,
} from '@/lib/simulation'

export const HISTORY_STORAGE_KEY = 'wifi-lab:history:v2'
export const LEGACY_HISTORY_STORAGE_KEY = 'wifi-lab:history:v1'
export const THEME_STORAGE_KEY = 'wifi-lab:theme'
export const QUALITY_STORAGE_KEY = 'wifi-lab:quality'

export const HISTORY_LIMIT = 60

const positionSchema = z.enum(['beside-router', 'between', 'beside-laptop', 'away'])

const vec2Schema = z.object({
  x: z.number().finite().min(-6).max(15),
  z: z.number().finite().min(-6).max(9),
})

const layoutSchema = z.object({
  router: vec2Schema,
  laptop: vec2Schema,
  microwave: vec2Schema,
})

const statsSchema = z.object({
  initial: z.number().finite().nullable(),
  final: z.number().finite().nullable(),
  min: z.number().finite().nullable(),
  max: z.number().finite().nullable(),
  avg: z.number().finite().nullable(),
})

const timelineSchema = z.array(z.number().finite()).max(120)

export const savedScenarioSchema = z.object({
  id: z.string().min(1).max(120),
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
  layout: layoutSchema,
  throughputHistory: timelineSchema,
  signalHistory: timelineSchema,
  signalEstimate: z.number().min(-140).max(20),
  throughputStats: statsSchema,
  signalStats: statsSchema,
  legacy: z.boolean().optional(),
  label: z.literal(SIMULATION_LABEL),
  schemaVersion: z.literal(2),
})

const historySchema = z.array(savedScenarioSchema)

const legacyScenarioSchema = z.object({
  id: z.string().min(1).max(120),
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

const legacyHistorySchema = z.array(legacyScenarioSchema)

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

function sortNewestFirst(items: SavedScenario[]): SavedScenario[] {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Upgrades a schema v1 record; old records never had a timeline, so replay is marked as unavailable. */
function migrateLegacyScenario(item: z.infer<typeof legacyScenarioSchema>): SavedScenario {
  const layout = defaultLayout(item.distance, item.position)
  const metrics = computeMetricsFromLayout({ microwaveOn: item.microwaveOn }, layout)
  return {
    id: item.id,
    name: item.name,
    createdAt: item.createdAt,
    distance: item.distance,
    microwaveOn: item.microwaveOn,
    position: item.position,
    duration: item.duration,
    throughput: item.throughput,
    observedThroughput: item.observedThroughput,
    baseline: item.baseline,
    interference: item.interference,
    layout,
    throughputHistory: [],
    signalHistory: [],
    signalEstimate: metrics.signal.estimateDbm,
    throughputStats: { ...EMPTY_STATS },
    signalStats: { ...EMPTY_STATS },
    legacy: true,
    label: SIMULATION_LABEL,
    schemaVersion: 2,
  }
}

export function loadHistory(): SavedScenario[] {
  const store = getStore()
  if (!store) return []
  try {
    const raw = store.getItem(HISTORY_STORAGE_KEY)
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw)
        const result = historySchema.safeParse(parsed)
        if (result.success) return sortNewestFirst(result.data)
        // Salvage individually valid records from a partially corrupted list.
        if (Array.isArray(parsed)) {
          const salvaged: SavedScenario[] = []
          for (const entry of parsed) {
            const single = savedScenarioSchema.safeParse(entry)
            if (single.success) salvaged.push(single.data)
          }
          return sortNewestFirst(salvaged)
        }
      } catch {
        // Fall through to the legacy key.
      }
    }

    const rawLegacy = store.getItem(LEGACY_HISTORY_STORAGE_KEY)
    if (!rawLegacy) return []
    const legacyParsed: unknown = JSON.parse(rawLegacy)
    const legacyResult = legacyHistorySchema.safeParse(legacyParsed)
    if (!legacyResult.success) return []
    const migrated = legacyResult.data.map(migrateLegacyScenario)
    persistHistory(migrated)
    return sortNewestFirst(migrated)
  } catch {
    return []
  }
}

export function persistHistory(items: SavedScenario[]): boolean {
  const store = getStore()
  if (!store) return false
  try {
    store.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)))
    return true
  } catch {
    try {
      // Quota exceeded: keep the newest half so the history still survives.
      store.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, Math.ceil(HISTORY_LIMIT / 3))))
      return true
    } catch {
      return false
    }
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
