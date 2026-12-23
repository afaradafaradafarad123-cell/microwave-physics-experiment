'use client'

import { useMemo } from 'react'
import { Grid, Line } from '@react-three/drei'
import type { ScenePalette } from './palette'

interface LabEnvironmentProps {
  palette: ScenePalette
  distance: number
}

const RULER_Z = -0.62

export function LabEnvironment({ palette, distance }: LabEnvironmentProps) {
  const ticks = useMemo(() => {
    const list: { value: number; major: boolean }[] = []
    for (let value = 0; value <= distance + 0.001; value += 0.5) {
      list.push({ value, major: Math.abs(value - Math.round(value)) < 0.001 })
    }
    return list
  }, [distance])

  const centerX = distance / 2 - 0.4

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[centerX, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 16]} />
        <meshStandardMaterial color={palette.floor} roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Scientific floor grid: 0.5 m cells and 1 m sections */}
      <Grid
        position={[centerX, 0.003, 0]}
        args={[24, 16]}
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
          [0, 0.016, 0],
          [distance, 0.016, 0],
        ]}
        color={palette.blue}
        lineWidth={1.6}
        dashed
        dashSize={0.13}
        gapSize={0.08}
        transparent
        opacity={0.85}
      />

      {/* Measurement ruler along the front edge of the path */}
      <mesh position={[distance / 2, 0.01, RULER_Z]}>
        <boxGeometry args={[distance + 0.06, 0.005, 0.022]} />
        <meshBasicMaterial color={palette.gold} transparent opacity={0.55} />
      </mesh>
      {ticks.map((tick) => (
        <mesh key={tick.value} position={[tick.value, 0.012, RULER_Z]}>
          <boxGeometry args={[tick.major ? 0.012 : 0.007, 0.007, tick.major ? 0.115 : 0.06]} />
          <meshBasicMaterial color={palette.gold} transparent opacity={tick.major ? 0.95 : 0.5} />
        </mesh>
      ))}
    </group>
  )
}
