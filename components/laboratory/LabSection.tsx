'use client'

import { useEffect, useRef, useState } from 'react'
import { Compass, Microwave, Ruler } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { LabStage } from './LabStage'
import { ControlPanel } from './ControlPanel'
import { LiveDashboard } from './LiveDashboard'
import { IperfTerminal } from './IperfTerminal'
import { GuidedMode } from './GuidedMode'
import { LabStoryIntro } from './LabStoryIntro'
import { requestFullscreenToggle } from '@/lib/lab-events'
import { SIMULATION_LABEL, formatNumber } from '@/lib/simulation'

function GeometryPanel() {
  const { metrics, isCustomLayout, positionLabel } = useExperiment()
  const { geometry } = metrics
  const rows = [
    { label: 'موضع الراوتر', value: `(${formatNumber(geometry.router.x, 1)}, ${formatNumber(geometry.router.z, 1)}) m` },
    { label: 'موضع اللابتوب', value: `(${formatNumber(geometry.laptop.x, 1)}, ${formatNumber(geometry.laptop.z, 1)}) m` },
    { label: 'موضع الميكروويف', value: `(${formatNumber(geometry.microwave.x, 1)}, ${formatNumber(geometry.microwave.z, 1)}) m` },
    { label: 'r: الميكروويف ← اللابتوب', value: `${formatNumber(geometry.r, 2)} m` },
    { label: 's: الميكروويف ← الراوتر', value: `${formatNumber(geometry.s, 2)} m` },
    { label: 'p: أقصر مسافة إلى المسار', value: `${formatNumber(geometry.p, 2)} m` },
  ]

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="geometry-title">
      <div className="flex items-center gap-2">
        <Ruler className="size-4 text-gold-strong" aria-hidden="true" />
        <h3 id="geometry-title" className="font-serif text-lg font-bold text-foreground">
          هندسة المشهد الحالية
        </h3>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        الإحداثيات نفسها التي يرسمها المشهد ثلاثي الأبعاد والخريطة ثنائية الأبعاد. المسافة d ={' '}
        {formatNumber(metrics.distance, 2)} m محسوبة من موضعي الراوتر واللابتوب الحاليين
        {isCustomLayout ? ' (تهيئة مخصصة: موضع مخصص)' : ` · الموضع القياسي: ${positionLabel}`}.
      </p>
      <dl className="mt-3 space-y-1.5 text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-2 border-t border-border pt-1.5 first:border-t-0 first:pt-0">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="mono-num font-medium text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-muted/60 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
        <Microwave className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
        موضع الفرن يغيّر المسافات الثلاث r وs وp، ومن ثم معامل التداخل I. يمكنك سحب الأجهزة في الخريطة ثنائية
        الأبعاد أو في المشهد ثلاثي الأبعاد، وتبقى كل الحسابات على نظام إحداثيات واحد. القيم إحداثيات توضيحية للنموذج.
      </p>
    </section>
  )
}

export function LabSection() {
  const { status, start, pause, reset } = useExperiment()
  const statusRef = useRef(status)
  const [guided, setGuided] = useState(false)

  useEffect(() => {
    statusRef.current = status
  }, [status])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (!target) return
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (event.metaKey || event.ctrlKey || event.altKey) return

      if (event.code === 'Space') {
        if (target.closest('button, a, [role="button"], [role="radio"]')) return
        event.preventDefault()
        if (statusRef.current === 'running') pause()
        else start()
        return
      }

      const key = event.key.toLowerCase()
      if (key === 'r') {
        reset()
      } else if (key === 'f') {
        event.preventDefault()
        requestFullscreenToggle()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [start, pause, reset])

  return (
    <section id="lab" className="no-print wrap py-14 sm:py-20">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          eyebrow="المختبر التفاعلي"
          title="مختبر فيزياء ثلاثي الأبعاد"
          highlights={['ثلاثي الأبعاد']}
          lead="حرّك المسافة، بدّل حالة الميكروويف وموضعه، ثم شغّل اختبارًا توضيحيًا يشبه iperf3. كل ما تراه هنا محسوب من النموذج الرياضي الشفاف المذكور لاحقًا."
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1.5 text-[11px] font-medium text-gold-strong">
            {SIMULATION_LABEL}
          </span>
          <ActionButton
            variant={guided ? 'accent' : 'outline'}
            size="sm"
            onClick={() => setGuided((value) => !value)}
            aria-pressed={guided}
          >
            <Compass aria-hidden="true" />
            {guided ? 'إخفاء الوضع الموجّه' : 'الوضع الموجّه'}
          </ActionButton>
        </div>
      </div>

      <div className="mt-8 grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <div className="order-2 min-w-0 space-y-4 xl:order-none xl:self-stretch">
          {guided ? <GuidedMode onExit={() => setGuided(false)} /> : null}
          <div className="min-w-0 xl:sticky xl:top-20 xl:z-10">
            <LabStage />
          </div>
        </div>
        <div className="order-1 min-w-0 xl:order-none">
          <LabStoryIntro />
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_20.5rem] xl:items-start">
        <div className="min-w-0 space-y-4">
          <LiveDashboard />
          <IperfTerminal />
        </div>
        <div className="space-y-4">
          <ControlPanel />
          <GeometryPanel />
        </div>
      </div>
    </section>
  )
}
