'use client'

import { useMemo } from 'react'
import { Grid, Line } from '@react-three/drei'
import type { LabLayout } from '@/types/experiment'
import { layoutDistance } from '@/lib/simulation'
import type { ScenePalette } from './palette'

interface LabEnvironmentProps {
  palette: ScenePalette
  layout: LabLayout
}

const FLOOR_WIDTH = 26
const FLOOR_DEPTH = 18
const RULER_OFFSET = 0.66

export function LabEnvironment({ palette, layout }: LabEnvironmentProps) {
  const { router, laptop } = layout
  const distance = layoutDistance(layout)
  const centerX = (router.x + laptop.x) / 2
  const centerZ = (router.z + laptop.z) / 2

  const dx = laptop.x - router.x
  const dz = laptop.z - router.z
  const length = Math.hypot(dx, dz) || 1
  const ux = dx / length
  const uz = dz / length
  const nx = -uz
  const nz = ux
  const side = nz > 0 ? -1 : 1
  const offsetX = nx * side * RULER_OFFSET
  const offsetZ = nz * side * RULER_OFFSET
  const rulerRotationY = Math.atan2(-uz, ux)

  const ticks = useMemo(() => {
    const list: { value: number; major: boolean }[] = []
    for (let value = 0; value <= distance + 0.001; value += 0.5) {
      list.push({ value, major: Math.abs(value - Math.round(value)) < 0.001 })
    }
    return list
  }, [distance])

  const midpointX = router.x + dx / 2 + offsetX
  const midpointZ = router.z + dz / 2 + offsetZ

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[centerX, 0, centerZ]} receiveShadow>
        <planeGeometry args={[FLOOR_WIDTH, FLOOR_DEPTH]} />
        <meshStandardMaterial color={palette.floor} roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Scientific floor grid: 0.5 m cells and 1 m sections */}
      <Grid
        position={[centerX, 0.003, centerZ]}
        args={[FLOOR_WIDTH, FLOOR_DEPTH]}
        cellSize={0.5}
        cellThickness={0.55}
        cellColor={palette.gridCell}
        sectionSize={1}
        sectionThickness={0.85}
        sectionColor={palette.gridSection}
        fadeDistance={38}
        fadeStrength={1.4}
        followCamera={false}
        infiniteGrid={false}
      />

      {/* Router-to-laptop axis on the floor */}
      <Line
        points={[
          [router.x, 0.016, router.z],
          [laptop.x, 0.016, laptop.z],
        ]}
        color={palette.blue}
        lineWidth={1.6}
        dashed
        dashSize={0.13}
        gapSize={0.08}
        transparent
        opacity={0.85}
      />

      {/* Measurement ruler along the side of the path */}
      <mesh position={[midpointX, 0.01, midpointZ]} rotation={[0, rulerRotationY, 0]}>
        <boxGeometry args={[distance + 0.06, 0.005, 0.022]} />
        <meshBasicMaterial color={palette.gold} transparent opacity={0.55} />
      </mesh>
      {ticks.map((tick) => {
        const px = router.x + ux * tick.value + offsetX
        const pz = router.z + uz * tick.value + offsetZ
        return (
          <mesh key={tick.value} position={[px, 0.012, pz]} rotation={[0, rulerRotationY, 0]}>
            <boxGeometry args={[0.012, 0.007, tick.major ? 0.22 : 0.11]} />
            <meshBasicMaterial color={palette.gold} transparent opacity={tick.major ? 0.95 : 0.5} />
          </mesh>
        )
      })}
    </group>
  )
}
