'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Vec2 } from '@/types/experiment'
import type { ScenePalette } from './palette'

interface LaptopModelProps {
  palette: ScenePalette
  /** Laptop coordinates in the shared lab spatial system (metres). */
  position: Vec2
  /** Current model throughput in Mbit/s, used to drive the on-screen bars. */
  throughput: number
  /** True while the test is running. */
  animated: boolean
  hasData: boolean
}

const BAR_COUNT = 3

export function LaptopModel({ palette, position, throughput, animated, hasData }: LaptopModelProps) {
  const bars = useRef<(THREE.Mesh | null)[]>([])
  const screenMaterial = useRef<THREE.MeshStandardMaterial>(null)
  const powerLed = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(({ clock }, delta) => {
    const time = clock.getElapsedTime()
    const step = Math.min(1, delta * 6)
    const normalized = Math.min(1, Math.max(0.04, throughput / 72))
    const base = hasData ? 0.02 + normalized * 0.11 : 0.03

    bars.current.forEach((bar, index) => {
      if (!bar) return
      const wobble = animated ? 0.82 + 0.18 * Math.sin(time * 3.2 + index * 1.4) : 0.9
      const desired = base * (0.68 + index * 0.17) * wobble
      bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, desired, step)
      bar.position.y = -0.072 + bar.scale.y / 2
    })

    if (screenMaterial.current) {
      const pulse = animated ? 0.1 * Math.sin(time * 2.4) : 0
      screenMaterial.current.emissiveIntensity = (hasData ? 0.34 : 0.16) + pulse
    }
    if (powerLed.current) {
      powerLed.current.emissiveIntensity = animated ? 0.5 + 0.5 * Math.abs(Math.sin(time * 2.2)) : 0.35
    }
  })

  return (
    <group position={[position.x, 0, position.z]}>
      {/* Base */}
      <RoundedBox args={[0.36, 0.018, 0.25]} radius={0.008} smoothness={3} position={[0, 0.012, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.metal} roughness={0.32} metalness={0.78} />
      </RoundedBox>

      {/* Keyboard well */}
      <mesh position={[0, 0.0222, 0.024]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.3, 0.135]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.7} metalness={0.2} />
      </mesh>
      {/* Key rows */}
      {[0, 1, 2, 3].map((row) => (
        <mesh key={row} position={[0, 0.0232, 0.072 - row * 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.275, 0.021]} />
          <meshStandardMaterial color={palette.metal} roughness={0.55} metalness={0.45} />
        </mesh>
      ))}
      {/* Trackpad */}
      <mesh position={[0, 0.0222, -0.082]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.105, 0.055]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.5} metalness={0.35} />
      </mesh>

      {/* Front lip power LED */}
      <mesh position={[-0.14, 0.014, -0.1265]}>
        <boxGeometry args={[0.02, 0.005, 0.003]} />
        <meshStandardMaterial
          ref={powerLed}
          color={palette.blue}
          emissive={palette.blue}
          emissiveIntensity={0.5}
          toneMapped={false}
        />
      </mesh>

      {/* Hinge */}
      <mesh position={[0, 0.024, 0.124]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 0.3, 14]} />
        <meshStandardMaterial color={palette.bodyAlt} roughness={0.45} metalness={0.5} />
      </mesh>

      {/* Lid + screen, tilted slightly back */}
      <group position={[0, 0.026, 0.125]} rotation={[-0.32, 0, 0]}>
        <RoundedBox args={[0.36, 0.24, 0.012]} radius={0.008} smoothness={3} position={[0, 0.12, 0.004]} castShadow>
          <meshStandardMaterial color={palette.metal} roughness={0.32} metalness={0.78} />
        </RoundedBox>

        <mesh position={[0, 0.12, -0.0035]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.33, 0.208]} />
          <meshStandardMaterial
            ref={screenMaterial}
            color={palette.screen}
            emissive={palette.blue}
            emissiveIntensity={0.2}
            roughness={0.22}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>

        {/* Educational iperf3-inspired screen: header bars, live throughput bars, status line */}
        <group position={[0, 0.12, -0.006]} rotation={[0, Math.PI, 0]}>
          {/* top header */}
          <mesh position={[-0.055, 0.084, 0]}>
            <planeGeometry args={[0.165, 0.012]} />
            <meshBasicMaterial color={palette.gold} toneMapped={false} />
          </mesh>
          <mesh position={[0.115, 0.084, 0]}>
            <planeGeometry args={[0.05, 0.008]} />
            <meshBasicMaterial color={palette.blue} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.068, 0]}>
            <planeGeometry args={[0.285, 0.003]} />
            <meshBasicMaterial color={palette.metal} transparent opacity={0.45} toneMapped={false} />
          </mesh>

          {/* baseline guides */}
          {[-0.072, -0.02, 0.032].map((y) => (
            <mesh key={y} position={[0.075, y, -0.0005]}>
              <planeGeometry args={[0.13, 0.002]} />
              <meshBasicMaterial color={palette.metal} transparent opacity={0.22} toneMapped={false} />
            </mesh>
          ))}

          {/* live bars */}
          {Array.from({ length: BAR_COUNT }, (_, index) => (
            <mesh
              key={index}
              ref={(element) => {
                bars.current[index] = element
              }}
              position={[0.033 + index * 0.042, -0.04, 0]}
            >
              <boxGeometry args={[0.032, 1, 0.001]} />
              <meshBasicMaterial color={index === 2 ? palette.gold : palette.blue} toneMapped={false} />
            </mesh>
          ))}

          {/* left column: status dots and lines */}
          {[-0.07, -0.045, -0.02].map((y, index) => (
            <mesh key={y} position={[-0.11, y, 0]}>
              <planeGeometry args={[0.07 - index * 0.012, 0.007]} />
              <meshBasicMaterial color={palette.metal} transparent opacity={0.5} toneMapped={false} />
            </mesh>
          ))}
          <mesh position={[-0.095, -0.092, 0]}>
            <planeGeometry args={[0.06, 0.008]} />
            <meshBasicMaterial color={palette.violet} transparent opacity={0.85} toneMapped={false} />
          </mesh>
          <mesh position={[-0.128, -0.092, 0]}>
            <circleGeometry args={[0.0055, 16]} />
            <meshBasicMaterial color={palette.blue} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
