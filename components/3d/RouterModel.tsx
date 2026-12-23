'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { QualityProfile, Vec2 } from '@/types/experiment'
import type { ScenePalette } from './palette'

interface RouterModelProps {
  palette: ScenePalette
  quality: QualityProfile
  /** True while a test is running or paused, which brightens LEDs and signal rings. */
  animated: boolean
  /** Router coordinates in the shared lab spatial system (metres). */
  position: Vec2
}

const LED_COUNT = 5

export function RouterModel({ palette, quality, animated, position }: RouterModelProps) {
  const ledMaterials = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const ringCount = quality === 'low' ? 1 : quality === 'balanced' ? 2 : 3

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()

    ledMaterials.current.forEach((material, index) => {
      if (!material) return
      const speed = 1.6 + index * 0.55
      const blink = animated ? 0.35 + 0.65 * Math.abs(Math.sin(time * speed + index * 0.9)) : 0.25
      material.emissiveIntensity = blink
    })

    rings.current.forEach((mesh, index) => {
      if (!mesh) return
      const phase = (((time * 0.32 + index / ringCount) % 1) + 1) % 1
      const scale = 0.35 + phase * 2.1
      mesh.scale.set(scale, scale, 1)
      const material = mesh.material as THREE.MeshBasicMaterial
      material.opacity = (1 - phase) * (animated ? 0.55 : 0.2)
    })
  })

  return (
    <group position={[position.x, 0, position.z]}>
      <RoundedBox args={[0.27, 0.05, 0.18]} radius={0.02} smoothness={3} position={[0, 0.032, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.body} roughness={0.42} metalness={0.4} />
      </RoundedBox>

      {/* Top panel with a subtle recessed detail */}
      <mesh position={[0, 0.0585, 0.004]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.205, 0.11]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.65} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.0592, 0.004]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.15, 0.012]} />
        <meshStandardMaterial color={palette.gold} roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Three antennas leaning toward the back */}
      {[-0.095, 0, 0.095].map((x, index) => (
        <group
          key={x}
          position={[x, 0.052, 0.072]}
          rotation={[0.32, 0, index === 0 ? 0.1 : index === 2 ? -0.1 : 0]}
        >
          <mesh position={[0, 0.135, 0]} castShadow>
            <cylinderGeometry args={[0.0065, 0.0085, 0.27, 10]} />
            <meshStandardMaterial color={palette.bodyAlt} roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.272, 0]}>
            <sphereGeometry args={[0.009, 10, 10]} />
            <meshStandardMaterial color={palette.bodyAlt} roughness={0.5} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Front status LEDs — they face the camera side of the stage */}
      {Array.from({ length: LED_COUNT }, (_, index) => (
        <mesh key={index} position={[-0.072 + index * 0.036, 0.038, -0.0905]}>
          <boxGeometry args={[0.016, 0.007, 0.004]} />
          <meshStandardMaterial
            ref={(element) => {
              ledMaterials.current[index] = element
            }}
            color={index === 2 ? palette.gold : palette.blue}
            emissive={index === 2 ? palette.gold : palette.blue}
            emissiveIntensity={0.6}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Wi-Fi signal rings expanding along the floor plane */}
      {Array.from({ length: ringCount }, (_, index) => (
        <mesh
          key={index}
          ref={(element) => {
            rings.current[index] = element
          }}
          position={[0, 0.12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.9, 1, 48]} />
          <meshBasicMaterial
            color={palette.blue}
            transparent
            opacity={0.3}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
