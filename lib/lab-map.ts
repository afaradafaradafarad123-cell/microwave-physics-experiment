import type { LabLayout, Vec2 } from '@/types/experiment'
import { LAB_BOUNDS } from '@/lib/simulation'

/**
 * Top-down map projection shared by the 2D canvas heatmap, the SVG overlay and
 * the pointer handlers. World coordinates are metres; the base view box is
 * 600×400 px (40 px per metre), origin (0, 0) at (80, 140).
 */
export const MAP_VIEW = {
  width: 600,
  height: 400,
  scale: 40,
  originX: 80,
  originY: 140,
} as const

export const MAP_WORLD_WINDOW = {
  minX: (0 - MAP_VIEW.originX) / MAP_VIEW.scale,
  maxX: (MAP_VIEW.width - MAP_VIEW.originX) / MAP_VIEW.scale,
  minZ: (0 - MAP_VIEW.originY) / MAP_VIEW.scale,
  maxZ: (MAP_VIEW.height - MAP_VIEW.originY) / MAP_VIEW.scale,
} as const

export { LAB_BOUNDS }

export const MAP_ZOOM_MIN = 1
export const MAP_ZOOM_MAX = 2.3

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1
  return Math.min(MAP_ZOOM_MAX, Math.max(MAP_ZOOM_MIN, zoom))
}

export function worldToMap(point: Vec2): { px: number; py: number } {
  return {
    px: MAP_VIEW.originX + point.x * MAP_VIEW.scale,
    py: MAP_VIEW.originY + point.z * MAP_VIEW.scale,
  }
}

export function mapToWorld(px: number, py: number): Vec2 {
  return {
    x: (px - MAP_VIEW.originX) / MAP_VIEW.scale,
    z: (py - MAP_VIEW.originY) / MAP_VIEW.scale,
  }
}

export interface MapViewBox {
  x: number
  y: number
  width: number
  height: number
  zoom: number
}

/** Zoomed view box that follows the midpoint between router and laptop. */
export function computeMapViewBox(layout: LabLayout, zoom: number): MapViewBox {
  const z = clampZoom(zoom)
  const width = MAP_VIEW.width / z
  const height = MAP_VIEW.height / z
  const a = worldToMap(layout.router)
  const b = worldToMap(layout.laptop)
  const rawCenterX = (a.px + b.px) / 2
  const rawCenterY = (a.py + b.py) / 2
  const centerX = Math.min(MAP_VIEW.width - width / 2, Math.max(width / 2, rawCenterX))
  const centerY = Math.min(MAP_VIEW.height - height / 2, Math.max(height / 2, rawCenterY))
  return {
    x: centerX - width / 2,
    y: centerY - height / 2,
    width,
    height,
    zoom: z,
  }
}

/** Converts client (screen) coordinates inside the SVG to world metres. */
export function clientToWorld(svg: SVGSVGElement, clientX: number, clientY: number): Vec2 | null {
  try {
    const matrix = svg.getScreenCTM()
    if (!matrix) return null
    const point = svg.createSVGPoint()
    point.x = clientX
    point.y = clientY
    const local = point.matrixTransform(matrix.inverse())
    return mapToWorld(local.x, local.y)
  } catch {
    return null
  }
}
