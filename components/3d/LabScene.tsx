'use client'

import { useEffect, useMemo, useRef, type ComponentRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { useTheme } from '@/components/providers/ThemeProvider'
import type { CameraPreset, QualityProfile, Vec2 } from '@/types/experiment'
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

function computeView(preset: CameraPreset, distance: number, microwave: Vec2, aspect = 1.6): View {
  // Portrait / narrow stages need extra distance so the whole apparatus stays in frame.
  const fit = Math.min(1.65, Math.max(1, 1.3 / Math.max(aspect, 0.5)))

  switch (preset) {
    case 'router':
      return { pos: new THREE.Vector3(0.85, 0.55, -1.15), target: new THREE.Vector3(0.02, 0.18, 0) }
    case 'laptop':
      return {
        pos: new THREE.Vector3(distance - 0.5, 0.55, -1.0),
        target: new THREE.Vector3(distance, 0.2, 0),
      }
    case 'microwave':
      return {
        pos: new THREE.Vector3(microwave.x + 0.8, 0.72, microwave.z - 1.4),
        target: new THREE.Vector3(microwave.x, 0.18, microwave.z),
      }
    case 'top':
      return {
        pos: new THREE.Vector3(distance / 2, (distance * 0.62 + 5.6) * fit, 0.02),
        target: new THREE.Vector3(distance / 2, 0, 0),
      }
    default:
      return {
        pos: new THREE.Vector3(
          distance / 2 + 0.15,
          2.9 * (0.75 + 0.25 * fit),
          -(0.855 * (distance + 2.5) * fit),
        ),
        target: new THREE.Vector3(distance / 2, 0.35, 0),
      }
  }
}

function CameraRig({
  preset,
  nonce,
  distance,
  microwave,
}: {
  preset: CameraPreset
  nonce: number
  distance: number
  microwave: Vec2
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const aspect = size.width / Math.max(1, size.height)
  const view = useMemo(
    () => computeView(preset, distance, microwave, aspect),
    [preset, distance, microwave.x, microwave.z, aspect],
  )
  const animating = useRef(true)
  const initialTarget = useRef(view.target.clone())

  useEffect(() => {
    animating.current = true
  }, [preset, nonce, view])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls) return
    if (animating.current) {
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
      enableDamping
      dampingFactor={0.08}
      enablePan
      minDistance={0.9}
      maxDistance={28}
      maxPolarAngle={Math.PI / 2 - 0.04}
      target={initialTarget.current}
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

function SceneContents({
  quality,
  preset,
  presetNonce,
  labels,
  labelElsRef,
}: Pick<LabSceneProps, 'quality' | 'preset' | 'presetNonce' | 'labels' | 'labelElsRef'>) {
  const { config, metrics, status } = useExperiment()
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const palette = useMemo(() => getScenePalette(dark), [dark])
  const { geometry } = metrics
  const distance = config.distance
  const animated = status === 'running' || status === 'paused'
  const hasData = status !== 'idle'

  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.bg, 15, 40]} />

      <ambientLight intensity={dark ? 0.75 : 0.9} />
      <hemisphereLight args={[palette.light, palette.floor, dark ? 0.55 : 0.65]} />
      <directionalLight
        position={[distance / 2 - 2, 7, -5]}
        intensity={dark ? 1.5 : 1.7}
        color={palette.light}
        castShadow={quality === 'high'}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0, 1.2, -0.7]} color={palette.blue} intensity={dark ? 2.2 : 1.1} distance={5} decay={2} />
      <pointLight position={[distance, 0.9, -0.7]} color={palette.gold} intensity={dark ? 1.5 : 0.8} distance={4.5} decay={2} />

      <LabEnvironment palette={palette} distance={distance} />
      <RouterModel palette={palette} quality={quality} animated={animated} />
      <LaptopModel
        palette={palette}
        distance={distance}
        throughput={metrics.throughput}
        animated={animated}
        hasData={hasData}
      />
      <MicrowaveModel palette={palette} position={geometry.microwave} on={config.microwaveOn} quality={quality} />

      <CameraRig preset={preset} nonce={presetNonce} distance={distance} microwave={geometry.microwave} />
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
      shadows={quality === 'high' ? 'percentage' : false}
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
