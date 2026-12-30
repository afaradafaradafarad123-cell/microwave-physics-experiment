'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type MutableRefObject,
  type ReactNode,
} from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { useTheme } from '@/components/providers/ThemeProvider'
import { layoutDistance } from '@/lib/simulation'
import { LAB_TOUR_PRESETS, LAB_TOUR_PROGRESS_EVENT, type LabTourProgressDetail } from '@/lib/lab-events'
import type { CameraPreset, DeviceId, LabLayout, QualityProfile, Vec2 } from '@/types/experiment'
import type { LabelElementMap, OverlayLabel } from './labels'
import { getScenePalette } from './palette'
import { LabEnvironment } from './LabEnvironment'
import { RouterModel } from './RouterModel'
import { LaptopModel } from './LaptopModel'
import { MicrowaveModel } from './MicrowaveModel'

export interface LabSceneProps {
  quality: QualityProfile
  preset: CameraPreset
  presetNonce: number
  /** When false the render loop stops completely (out of viewport / hidden tab). */
  active: boolean
  labels: OverlayLabel[]
  labelElsRef: MutableRefObject<LabelElementMap>
  captureRef?: MutableRefObject<(() => string | null) | null>
  onReady?: () => void
}

interface View {
  pos: THREE.Vector3
  target: THREE.Vector3
}

const DRAG_THROTTLE_MS = 32

function midpoint(layout: LabLayout): Vec2 {
  return {
    x: (layout.router.x + layout.laptop.x) / 2,
    z: (layout.router.z + layout.laptop.z) / 2,
  }
}

function computeView(preset: CameraPreset, layout: LabLayout, aspect = 1.6): View {
  // Portrait / narrow stages need extra distance so the whole apparatus stays in frame.
  const fit = Math.min(1.65, Math.max(1, 1.3 / Math.max(aspect, 0.5)))
  const mid = midpoint(layout)
  const span = layoutDistance(layout)

  switch (preset) {
    case 'router':
      return {
        pos: new THREE.Vector3(layout.router.x + 0.85, 0.62, layout.router.z - 1.25),
        target: new THREE.Vector3(layout.router.x, 0.18, layout.router.z),
      }
    case 'laptop':
      return {
        pos: new THREE.Vector3(layout.laptop.x - 0.5, 0.62, layout.laptop.z - 1.15),
        target: new THREE.Vector3(layout.laptop.x, 0.2, layout.laptop.z),
      }
    case 'microwave':
      return {
        pos: new THREE.Vector3(layout.microwave.x + 0.8, 0.78, layout.microwave.z - 1.5),
        target: new THREE.Vector3(layout.microwave.x, 0.18, layout.microwave.z),
      }
    case 'top':
      return {
        pos: new THREE.Vector3(mid.x, (span * 0.62 + 5.8) * fit, mid.z + 0.02),
        target: new THREE.Vector3(mid.x, 0, mid.z),
      }
    default:
      return {
        pos: new THREE.Vector3(
          mid.x + 0.15,
          2.9 * (0.75 + 0.25 * fit),
          mid.z - 0.855 * (span + 2.5) * fit,
        ),
        target: new THREE.Vector3(mid.x, 0.35, mid.z),
      }
  }
}

function CameraRig({
  preset,
  nonce,
  layout,
  enabled,
}: {
  preset: CameraPreset
  nonce: number
  layout: LabLayout
  enabled: boolean
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const aspect = size.width / Math.max(1, size.height)
  const view = useMemo(
    () => computeView(preset, layout, aspect),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [preset, layout.router.x, layout.router.z, layout.laptop.x, layout.laptop.z, layout.microwave.x, layout.microwave.z, aspect],
  )
  const tourCurves = useMemo(() => {
    const views = LAB_TOUR_PRESETS.map((tourPreset) => computeView(tourPreset, layout, aspect))
    return {
      pos: new THREE.CatmullRomCurve3(views.map((v) => v.pos), false, 'centripetal', 0.5),
      target: new THREE.CatmullRomCurve3(views.map((v) => v.target), false, 'centripetal', 0.5),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout.router.x, layout.router.z, layout.laptop.x, layout.laptop.z, layout.microwave.x, layout.microwave.z, aspect])

  const animating = useRef(true)
  const tourRef = useRef<{ active: boolean; progress: number; userOverride: boolean }>({
    active: false,
    progress: 0,
    userOverride: false,
  })
  const tourPos = useMemo(() => new THREE.Vector3(), [])
  const tourTarget = useMemo(() => new THREE.Vector3(), [])
  const initialTarget = useRef(view.target.clone())

  useEffect(() => {
    const onTourProgress = (event: Event) => {
      const detail = (event as CustomEvent<LabTourProgressDetail>).detail
      if (!detail) return
      if (!detail.active) {
        tourRef.current.active = false
        tourRef.current.userOverride = false
        return
      }
      if (!tourRef.current.userOverride) {
        tourRef.current.active = true
        tourRef.current.progress = detail.progress
        animating.current = false
      }
    }
    window.addEventListener(LAB_TOUR_PROGRESS_EVENT, onTourProgress)
    return () => window.removeEventListener(LAB_TOUR_PROGRESS_EVENT, onTourProgress)
  }, [])

  useEffect(() => {
    // Explicit preset button / stage click always cancels scroll scrubbing.
    if (enabled) {
      tourRef.current.active = false
      animating.current = true
    }
  }, [preset, nonce, view, enabled])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls) return

    if (enabled && tourRef.current.active && !tourRef.current.userOverride) {
      const t = tourRef.current.progress
      tourCurves.pos.getPoint(t, tourPos)
      tourCurves.target.getPoint(t, tourTarget)
      const alpha = 1 - Math.exp(-delta * 8.5)
      camera.position.lerp(tourPos, alpha)
      controls.target.lerp(tourTarget, alpha)
    } else if (animating.current) {
      const alpha = 1 - Math.exp(-delta * 5.5)
      camera.position.lerp(view.pos, alpha)
      controls.target.lerp(view.target, alpha)
      if (camera.position.distanceTo(view.pos) < 0.015 && controls.target.distanceTo(view.target) < 0.015) {
        camera.position.copy(view.pos)
        controls.target.copy(view.target)
        animating.current = false
      }
    }
    controls.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={enabled}
      enableDamping
      dampingFactor={0.08}
      enablePan
      minDistance={0.9}
      maxDistance={28}
      maxPolarAngle={Math.PI / 2 - 0.04}
      target={initialTarget.current}
      onStart={() => {
        animating.current = false
        tourRef.current.active = false
        tourRef.current.userOverride = true
      }}
    />
  )
}

/**
 * Projects registered label anchors to screen space every frame and moves the
 * matching DOM chips. Keeps labels crisp without mounting React roots inside
 * the canvas.
 */
function LabelProjector({
  labels,
  labelElsRef,
}: {
  labels: OverlayLabel[]
  labelElsRef: MutableRefObject<LabelElementMap>
}) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const vector = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const elements = labelElsRef.current
    if (!elements) return
    for (const label of labels) {
      const element = elements.get(label.id)
      if (!element) continue
      vector.set(label.position[0], label.position[1], label.position[2]).project(camera)
      const inFront = vector.z > -1 && vector.z < 1
      if (!inFront) {
        element.style.opacity = '0'
        continue
      }
      const rawX = (vector.x * 0.5 + 0.5) * size.width
      const rawY = (-vector.y * 0.5 + 0.5) * size.height
      const offscreen = rawX < -140 || rawY < -70 || rawX > size.width + 140 || rawY > size.height + 70
      const padX = Math.min(58, size.width * 0.17)
      const x = Math.min(size.width - padX, Math.max(padX, rawX))
      const y = Math.min(size.height - 20, Math.max(18, rawY))
      element.style.opacity = offscreen ? '0' : '1'
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
    }
  })

  return null
}

/** Projects the pointer ray onto the floor plane (y = 0). */
function groundPoint(ray: THREE.Ray, fallback: Vec2): Vec2 {
  const dir = ray.direction
  if (Math.abs(dir.y) < 1e-5) return fallback
  const t = (0 - ray.origin.y) / dir.y
  if (!Number.isFinite(t) || t < 0) return fallback
  return { x: ray.origin.x + dir.x * t, z: ray.origin.z + dir.z * t }
}

interface DraggableDeviceProps {
  id: DeviceId
  enabled: boolean
  active: boolean
  onStart: (id: DeviceId, event: ThreeEvent<PointerEvent>) => void
  onMove: (id: DeviceId, event: ThreeEvent<PointerEvent>) => void
  onEnd: (id: DeviceId, event: ThreeEvent<PointerEvent>) => void
  children: ReactNode
}

function DraggableDevice({ id, enabled, active, onStart, onMove, onEnd, children }: DraggableDeviceProps) {
  useEffect(() => {
    if (!active) return
    const previous = document.body.style.cursor
    document.body.style.cursor = 'grabbing'
    return () => {
      document.body.style.cursor = previous
    }
  }, [active])

  useEffect(() => {
    return () => {
      document.body.style.cursor = ''
    }
  }, [])

  return (
    <group
      onPointerDown={(event) => {
        if (!enabled) return
        event.stopPropagation()
        onStart(id, event)
      }}
      onPointerMove={(event) => {
        if (!active) return
        event.stopPropagation()
        onMove(id, event)
      }}
      onPointerUp={(event) => {
        if (!active) return
        event.stopPropagation()
        onEnd(id, event)
      }}
      onPointerCancel={(event) => {
        if (!active) return
        onEnd(id, event)
      }}
      onPointerOver={(event) => {
        if (!enabled) return
        event.stopPropagation()
        document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        if (!active) document.body.style.cursor = ''
      }}
    >
      {children}
    </group>
  )
}

function SceneContents({
  quality,
  preset,
  presetNonce,
  labels,
  labelElsRef,
}: Pick<LabSceneProps, 'quality' | 'preset' | 'presetNonce' | 'labels' | 'labelElsRef'>) {
  const { config, metrics, status, samples, setDevicePosition, setDuration, start, pause } = useExperiment()
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const palette = useMemo(() => getScenePalette(dark), [dark])
  const { geometry } = metrics
  const animated = status === 'running' || status === 'paused'
  const hasData = status !== 'idle'

  const layout = useMemo<LabLayout>(
    () => ({ router: geometry.router, laptop: geometry.laptop, microwave: geometry.microwave }),
    [geometry],
  )

  const dragEnabled = status !== 'running' && status !== 'countdown'
  const [dragging, setDragging] = useState<DeviceId | null>(null)
  const dragRef = useRef<{
    device: DeviceId
    offset: Vec2
    lastTime: number
    pending: Vec2 | null
  } | null>(null)

  const anchorFor = useCallback(
    (device: DeviceId): Vec2 => {
      if (device === 'router') return geometry.router
      if (device === 'laptop') return geometry.laptop
      return geometry.microwave
    },
    [geometry],
  )

  const handleDragStart = (device: DeviceId, event: ThreeEvent<PointerEvent>) => {
    if (!dragEnabled) return
    const anchor = anchorFor(device)
    const point = groundPoint(event.ray, anchor)
    dragRef.current = {
      device,
      offset: { x: anchor.x - point.x, z: anchor.z - point.z },
      lastTime: 0,
      pending: null,
    }
    setDragging(device)
    try {
      const target = event.target as unknown as { setPointerCapture?: (pointerId: number) => void }
      target.setPointerCapture?.(event.pointerId)
    } catch {
      // Pointer capture is optional for the drag interaction.
    }
  }

  const handleDragMove = (device: DeviceId, event: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current
    if (!drag || drag.device !== device) return
    const point = groundPoint(event.ray, anchorFor(device))
    const next = { x: point.x + drag.offset.x, z: point.z + drag.offset.z }
    drag.pending = next
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (now - drag.lastTime >= DRAG_THROTTLE_MS) {
      drag.lastTime = now
      drag.pending = null
      setDevicePosition(device, next)
    }
  }

  const handleDragEnd = (device: DeviceId, event: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current
    if (!drag || drag.device !== device) return
    if (drag.pending) setDevicePosition(device, drag.pending)
    dragRef.current = null
    setDragging(null)
    try {
      const target = event.target as unknown as { releasePointerCapture?: (pointerId: number) => void }
      target.releasePointerCapture?.(event.pointerId)
    } catch {
      // ignore
    }
  }

  const dragHandlers = (device: DeviceId) => ({
    id: device,
    enabled: dragEnabled,
    active: dragging === device,
    onStart: handleDragStart,
    onMove: handleDragMove,
    onEnd: handleDragEnd,
  })

  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.bg, 15, 40]} />

      <ambientLight intensity={dark ? 0.75 : 0.9} />
      <hemisphereLight args={[palette.light, palette.floor, dark ? 0.55 : 0.65]} />
      <directionalLight
        position={[layout.laptop.x / 2 - 2, 7, layout.laptop.z - 5]}
        intensity={dark ? 1.5 : 1.7}
        color={palette.light}
        castShadow={quality !== 'low'}
        shadow-mapSize-width={quality === 'high' ? 1024 : 512}
        shadow-mapSize-height={quality === 'high' ? 1024 : 512}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
      />
      <pointLight
        position={[layout.router.x, 1.2, layout.router.z - 0.7]}
        color={palette.blue}
        intensity={dark ? 2.2 : 1.1}
        distance={5}
        decay={2}
      />
      <pointLight
        position={[layout.laptop.x, 0.9, layout.laptop.z - 0.7]}
        color={palette.cyan}
        intensity={dark ? 1.5 : 0.8}
        distance={4.5}
        decay={2}
      />

      <LabEnvironment palette={palette} layout={layout} />

      <DraggableDevice {...dragHandlers('router')}>
        <RouterModel palette={palette} quality={quality} animated={animated} position={layout.router} />
      </DraggableDevice>
      <DraggableDevice {...dragHandlers('laptop')}>
        <LaptopModel
          palette={palette}
          position={layout.laptop}
          throughput={metrics.throughput}
          animated={animated}
          hasData={hasData}
          status={status}
          samples={samples}
          duration={config.duration}
          onScreenActivate={() => {
            if (status === 'running') pause()
            else if (status === 'paused') start()
            else if (status === 'idle' || status === 'done') {
              if (config.duration !== 10) setDuration(10)
              start()
            }
          }}
        />
      </DraggableDevice>
      <DraggableDevice {...dragHandlers('microwave')}>
        <MicrowaveModel palette={palette} position={layout.microwave} on={config.microwaveOn} quality={quality} />
      </DraggableDevice>

      <CameraRig preset={preset} nonce={presetNonce} layout={layout} enabled={!dragging} />
      <LabelProjector labels={labels} labelElsRef={labelElsRef} />
    </>
  )
}

export default function LabScene({
  quality,
  preset,
  presetNonce,
  active,
  labels,
  labelElsRef,
  captureRef,
  onReady,
}: LabSceneProps) {
  useEffect(() => {
    return () => {
      if (captureRef) captureRef.current = null
    }
  }, [captureRef])

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={quality === 'low' ? 1 : [1, quality === 'high' ? 2 : 1.5]}
      shadows={quality === 'low' ? false : quality === 'high' ? 'percentage' : 'basic'}
      gl={{
        antialias: quality !== 'low',
        preserveDrawingBuffer: true,
        powerPreference: quality === 'high' ? 'high-performance' : 'default',
        alpha: false,
      }}
      camera={{ fov: 42, near: 0.1, far: 140, position: [0.1, 4.5, -6.5] }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement
        if (captureRef) {
          captureRef.current = () => {
            try {
              return canvas.toDataURL('image/png')
            } catch {
              return null
            }
          }
        }
        onReady?.()
      }}
    >
      <SceneContents
        quality={quality}
        preset={preset}
        presetNonce={presetNonce}
        labels={labels}
        labelElsRef={labelElsRef}
      />
    </Canvas>
  )
}
