'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from '@/lib/gsap'
import type { QualityProfile, Vec2 } from '@/types/experiment'
import type { ScenePalette } from './palette'

interface MicrowaveModelProps {
  palette: ScenePalette
  position: Vec2
  on: boolean
  quality: QualityProfile
}

const BODY_WIDTH = 0.52
const BODY_HEIGHT = 0.31
const BODY_DEPTH = 0.38
const CAVITY_X = -0.055

export function MicrowaveModel({ palette, position, on, quality }: MicrowaveModelProps) {
  const turntable = useRef<THREE.Group>(null)
  const glassMaterial = useRef<THREE.MeshStandardMaterial>(null)
  const displayMaterial = useRef<THREE.MeshStandardMaterial>(null)
  const cavityLight = useRef<THREE.PointLight>(null)
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const powerRef = useRef({ level: on ? 1 : 0 })
  const ringCount = quality === 'low' ? 1 : quality === 'balanced' ? 3 : 5

  useEffect(() => {
    const tween = gsap.to(powerRef.current, {
      level: on ? 1 : 0,
      duration: on ? 0.65 : 0.5,
      ease: on ? 'power3.out' : 'power2.out',
      overwrite: true,
    })
    return () => {
      tween.kill()
    }
  }, [on])

  useFrame(({ clock }, delta) => {
    const time = clock.getElapsedTime()
    const power = powerRef.current.level

    if (turntable.current && power > 0.005) {
      turntable.current.rotation.y += delta * 1.25 * power
    }

    if (glassMaterial.current) {
      const target = 0.02 + power * (0.24 + 0.14 * Math.sin(time * 5))
      glassMaterial.current.emissiveIntensity = target
    }

    if (displayMaterial.current) {
      const target = 0.06 + power * (1.3 + 0.35 * Math.sin(time * 3))
      displayMaterial.current.emissiveIntensity = target
    }

    if (cavityLight.current) {
      cavityLight.current.intensity = power * (2.3 + 0.5 * Math.sin(time * 5))
    }

    rings.current.forEach((mesh, index) => {
      if (!mesh) return
      const material = mesh.material as THREE.MeshBasicMaterial
      if (power <= 0.005) {
        material.opacity = 0
        return
      }
      const phase = (((time * (0.35 + 0.2 * power) + index / ringCount) % 1) + 1) % 1
      const scale = 0.3 + phase * (1.2 + 0.65 * power)
      mesh.scale.set(scale, scale, 1)
      material.opacity = (1 - phase) * 0.52 * power
    })
  })

  const halfH = BODY_HEIGHT / 2 + 0.01
  const midY = 0.01 + BODY_HEIGHT / 2
  const outerBottom = 0.01
  const outerTop = 0.01 + BODY_HEIGHT
  const wallHeight = BODY_HEIGHT - 0.04
  const shell = <meshStandardMaterial color={palette.body} roughness={0.42} metalness={0.55} />

  return (
    <group position={[position.x, 0, position.z]}>
      {/* Open-front appliance shell so the cavity is visible through the glass */}
      <mesh position={[0, outerTop - 0.01, 0]} castShadow receiveShadow>
        <boxGeometry args={[BODY_WIDTH, 0.02, BODY_DEPTH]} />
        {shell}
      </mesh>
      <mesh position={[0, outerBottom + 0.01, 0]} castShadow receiveShadow>
        <boxGeometry args={[BODY_WIDTH, 0.02, BODY_DEPTH]} />
        {shell}
      </mesh>
      <mesh position={[-BODY_WIDTH / 2 + 0.012, midY, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.024, wallHeight, BODY_DEPTH]} />
        {shell}
      </mesh>
      <mesh position={[0.2, midY, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, wallHeight, BODY_DEPTH]} />
        {shell}
      </mesh>
      <mesh position={[CAVITY_X, midY, BODY_DEPTH / 2 - 0.012]} receiveShadow>
        <boxGeometry args={[0.39, wallHeight, 0.024]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Interior back panel */}
      <mesh position={[CAVITY_X, midY, BODY_DEPTH / 2 - 0.026]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.386, wallHeight - 0.004]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.75} metalness={0.2} />
      </mesh>

      {/* Turntable + mug inside the oven */}
      <group ref={turntable} position={[CAVITY_X, outerBottom + 0.02, 0]}>
        <mesh position={[0, 0.004, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.008, 36]} />
          <meshStandardMaterial color={palette.bodyAlt} roughness={0.25} metalness={0.15} transparent opacity={0.95} />
        </mesh>
        <group position={[0.025, 0.008, -0.01]}>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.036, 0.032, 0.08, 24]} />
            <meshStandardMaterial color="#f6f3eb" roughness={0.35} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.077, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.004, 24]} />
            <meshStandardMaterial color="#3d2412" roughness={0.25} />
          </mesh>
          <mesh position={[0.042, 0.044, 0]}>
            <torusGeometry args={[0.02, 0.006, 8, 20]} />
            <meshStandardMaterial color="#f6f3eb" roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Light spilling from the cavity when the oven is on */}
      <pointLight ref={cavityLight} position={[CAVITY_X, midY, 0.02]} color={palette.violet} intensity={0} distance={1.3} decay={2} />

      {/* Door glass (slightly tinted so the turntable stays visible) */}
      <mesh position={[CAVITY_X, midY, -BODY_DEPTH / 2 + 0.004]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.375, 0.232]} />
        <meshStandardMaterial
          ref={glassMaterial}
          color="#04101c"
          transparent
          opacity={0.34}
          roughness={0.12}
          metalness={0.25}
          emissive={palette.violet}
          emissiveIntensity={0.02}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Door frame */}
      {[
        { pos: [CAVITY_X, outerTop - 0.016, -BODY_DEPTH / 2 - 0.004] as [number, number, number], size: [0.4, 0.02, 0.012] as [number, number, number] },
        { pos: [CAVITY_X, outerBottom + 0.018, -BODY_DEPTH / 2 - 0.004] as [number, number, number], size: [0.4, 0.02, 0.012] as [number, number, number] },
        { pos: [-0.248, midY, -BODY_DEPTH / 2 - 0.004] as [number, number, number], size: [0.02, 0.245, 0.012] as [number, number, number] },
        { pos: [0.136, midY, -BODY_DEPTH / 2 - 0.004] as [number, number, number], size: [0.02, 0.245, 0.012] as [number, number, number] },
      ].map((part, index) => (
        <mesh key={index} position={part.pos} castShadow>
          <boxGeometry args={part.size} />
          <meshStandardMaterial color={palette.bodyAlt} roughness={0.4} metalness={0.55} />
        </mesh>
      ))}

      {/* Handle */}
      <mesh position={[0.108, midY, -BODY_DEPTH / 2 - 0.032]} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 0.21, 14]} />
        <meshStandardMaterial color={palette.metal} roughness={0.25} metalness={0.85} />
      </mesh>
      {[midY + 0.08, midY - 0.08].map((y) => (
        <mesh key={y} position={[0.108, y, -BODY_DEPTH / 2 - 0.018]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0065, 0.0065, 0.03, 10]} />
          <meshStandardMaterial color={palette.metal} roughness={0.3} metalness={0.8} />
        </mesh>
      ))}

      {/* Control column: digital display + buttons */}
      <mesh position={[0.2, midY, -BODY_DEPTH / 2 - 0.002]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.104, 0.265]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0.2, 0.268, -BODY_DEPTH / 2 - 0.006]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.082, 0.044]} />
        <meshStandardMaterial
          ref={displayMaterial}
          color="#0d0b04"
          emissive={palette.gold}
          emissiveIntensity={0.08}
          toneMapped={false}
        />
      </mesh>
      {[0.2, 0.165, 0.13].map((y) => (
        <mesh key={y} position={[0.2, y, -BODY_DEPTH / 2 - 0.007]}>
          <boxGeometry args={[0.04, 0.017, 0.006]} />
          <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0.2, 0.088, -BODY_DEPTH / 2 - 0.008]}>
        <boxGeometry args={[0.044, 0.022, 0.008]} />
        <meshStandardMaterial
          color={palette.gold}
          emissive={palette.gold}
          emissiveIntensity={on ? 0.9 : 0.25}
          roughness={0.45}
          metalness={0.3}
          toneMapped={false}
        />
      </mesh>

      {/* Illustrative leakage waves when the oven is ON */}
      {Array.from({ length: ringCount }, (_, index) => (
        <mesh
          key={index}
          ref={(element) => {
            rings.current[index] = element
          }}
          position={[0, 0.19, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.92, 1, 40]} />
          <meshBasicMaterial
            color={palette.cyan}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
