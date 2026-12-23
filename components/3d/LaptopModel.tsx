'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { ExperimentStatus, TerminalSample, Vec2 } from '@/types/experiment'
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
  status: ExperimentStatus
  samples: TerminalSample[]
  duration: number
  onScreenActivate: () => void
}


export function LaptopModel({ palette, position, throughput, animated, hasData, status, samples, duration, onScreenActivate }: LaptopModelProps) {
  const screenMaterial = useRef<THREE.MeshStandardMaterial>(null)
  const powerLed = useRef<THREE.MeshStandardMaterial>(null)


  const screenCanvas = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 404
    return canvas
  }, [])
  const screenTexture = useMemo(() => {
    const texture = new THREE.CanvasTexture(screenCanvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [screenCanvas])

  // Screen flow: iperf3 interface opens first, then after 2s switches to readings display.
  const [screenView, setScreenView] = useState<'interface' | 'readings'>('interface')
  useEffect(() => {
    if (status === 'countdown' || status === 'running') {
      setScreenView('interface')
      const timer = window.setTimeout(() => setScreenView('readings'), 2000)
      return () => window.clearTimeout(timer)
    }
    if (status === 'idle') setScreenView('interface')
    if (status === 'done' || status === 'paused') setScreenView('readings')
  }, [status])

  useEffect(() => {
    const ctx = screenCanvas.getContext('2d')
    if (!ctx) return
    const W = screenCanvas.width
    const H = screenCanvas.height
    ctx.fillStyle = '#081126'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#101d42'
    ctx.fillRect(0, 0, W, 46)
    ctx.fillStyle = '#f5d67b'
    ctx.font = 'bold 24px monospace'
    ctx.textAlign = 'left'
    ctx.fillText('iperf3', 18, 32)
    ctx.fillStyle = '#9fb4e8'
    ctx.font = '17px monospace'
    ctx.fillText('192.168.1.10 : 5201   TCP   10s', 130, 31)
    ctx.fillStyle = status === 'running' ? '#4ade80' : status === 'paused' ? '#fbbf24' : '#64748b'
    ctx.beginPath()
    ctx.arc(W - 26, 23, 9, 0, Math.PI * 2)
    ctx.fill()

    if (screenView === 'readings') {
      ctx.fillStyle = '#9fb4e8'
      ctx.font = 'bold 20px sans-serif'
      ctx.fillText('READINGS', 18, 82)
      const mean = samples.length ? samples.reduce((sum, x) => sum + x.throughput, 0) / samples.length : throughput
      ctx.fillStyle = '#f7f2e7'
      ctx.font = 'bold 92px monospace'
      ctx.fillText(mean.toFixed(1), 18, 185)
      ctx.font = '24px monospace'
      ctx.fillStyle = '#94a3b8'
      ctx.fillText('Mbit/s  average', 330, 185)
      const last = samples[samples.length - 1]
      ctx.font = '20px monospace'
      ctx.fillStyle = '#7dd3fc'
      ctx.fillText(
        last ? `second ${last.second}/${duration}   last ${last.throughput.toFixed(2)} Mbits/sec` : `waiting for first second...`,
        18,
        228,
      )
      const graphY2 = H - 92
      ctx.strokeStyle = 'rgba(148,163,184,.4)'
      ctx.strokeRect(18, graphY2, 560, 56)
      const bars2 = samples.length ? samples : [{ throughput }]
      bars2.slice(-10).forEach((sample, i) => {
        const h = Math.max(3, Math.min(52, (sample.throughput / 72) * 52))
        ctx.fillStyle = sample.throughput < 25 ? '#f87171' : sample.throughput < 45 ? '#fbbf24' : '#38bdf8'
        ctx.fillRect(28 + i * 55, graphY2 + 56 - h, 40, h)
      })
      ctx.fillStyle = status === 'running' ? '#b45309' : '#2563eb'
      ctx.beginPath()
      ctx.roundRect(18, H - 30, 250, 24, 8)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 15px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(status === 'running' ? 'STOP / PAUSE' : status === 'paused' ? 'RESUME TEST' : 'START 10s TEST', 143, H - 13)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#f5d67b'
      ctx.font = '14px sans-serif'
      ctx.fillText('محاكاة توضيحية — ليست قياسات حقيقية', W - 16, H - 12)
      ctx.textAlign = 'left'
      screenTexture.needsUpdate = true
      return
    }

    ctx.font = '18px monospace'
    ctx.fillStyle = '#7dd3fc'
    ctx.fillText(`$ iperf3 -c 192.168.1.10 -t ${duration} -i 1`, 18, 78)
    ctx.fillStyle = '#94a3b8'
    ctx.font = '16px monospace'
    if (status === 'idle') ctx.fillText('Ready. Click screen to start the illustrative test.', 18, 108)
    if (status === 'countdown') ctx.fillText('Connecting to host 192.168.1.10, port 5201 ...', 18, 108)
    if (status !== 'idle' && status !== 'countdown') {
      ctx.fillText('[ ID] Interval        Transfer     Bitrate', 18, 104)
    }
    const visible = samples.slice(-6)
    visible.forEach((sample, i) => {
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '17px monospace'
      const interval = `${(sample.second - 1).toFixed(2)}-${sample.second.toFixed(2)}`
      ctx.fillText(
        `[  5] ${interval} sec  ${sample.transferMB.toFixed(2)} MBytes  ${sample.throughput.toFixed(2)} Mbits/sec`,
        18,
        134 + i * 26,
      )
    })
    if (status === 'done' && samples.length) {
      const mean = samples.reduce((sum, x) => sum + x.throughput, 0) / samples.length
      ctx.fillStyle = '#f5d67b'
      ctx.fillText(`[  5] 0.00-${duration.toFixed(2)} sec  ${mean.toFixed(2)} Mbits/sec  receiver`, 18, 134 + visible.length * 26)
    }
    if (status === 'paused') {
      ctx.fillStyle = '#fbbf24'
      ctx.fillText('Paused - click screen to resume.', 18, 134 + visible.length * 26)
    }

    // mini bar graph of per-second throughput
    const graphY = H - 92
    ctx.strokeStyle = 'rgba(148,163,184,.4)'
    ctx.strokeRect(18, graphY, 380, 56)
    const bars = samples.length ? samples : [{ throughput }]
    bars.slice(-10).forEach((sample, i) => {
      const h = Math.max(3, Math.min(52, (sample.throughput / 72) * 52))
      ctx.fillStyle = sample.throughput < 25 ? '#f87171' : sample.throughput < 45 ? '#fbbf24' : '#38bdf8'
      ctx.fillRect(26 + i * 37, graphY + 56 - h, 26, h)
    })
    ctx.fillStyle = '#e2e8f0'
    ctx.font = 'bold 25px monospace'
    ctx.fillText(`${throughput.toFixed(1)}`, 430, graphY + 30)
    ctx.font = '15px monospace'
    ctx.fillStyle = '#94a3b8'
    ctx.fillText('Mbit/s', 430, graphY + 52)

    // start / stop button
    const running = status === 'running'
    ctx.fillStyle = running ? '#b45309' : '#2563eb'
    ctx.beginPath()
    ctx.roundRect(18, H - 30, 250, 24, 8)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 15px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(
      running ? 'STOP / PAUSE' : status === 'paused' ? 'RESUME TEST' : 'START 10s TEST',
      143,
      H - 13,
    )
    ctx.textAlign = 'right'
    ctx.fillStyle = '#f5d67b'
    ctx.font = '14px sans-serif'
    ctx.fillText('محاكاة توضيحية — ليست قياسات حقيقية', W - 16, H - 12)
    ctx.textAlign = 'left'
    screenTexture.needsUpdate = true
  }, [screenCanvas, screenTexture, status, samples, duration, throughput, screenView])

  useEffect(() => () => screenTexture.dispose(), [screenTexture])

  useFrame(({ clock }, delta) => {
    const time = clock.getElapsedTime()
    const step = Math.min(1, delta * 6)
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

        <mesh
          position={[0, 0.12, -0.0035]}
          rotation={[0, Math.PI, 0]}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onScreenActivate()
          }}
          onPointerOver={(event) => {
            event.stopPropagation()
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
          }}
        >
          <planeGeometry args={[0.33, 0.208]} />
          <meshStandardMaterial
            ref={screenMaterial}
            map={screenTexture}
            emissive="#ffffff"
            emissiveMap={screenTexture}
            emissiveIntensity={0.55}
            roughness={0.22}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>

      </group>
    </group>
  )
}
