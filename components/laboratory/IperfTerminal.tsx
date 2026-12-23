'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Terminal } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { formatNumber } from '@/lib/simulation'

type Tone = 'muted' | 'command' | 'sample' | 'summary' | 'warning'

interface Line {
  key: string
  tone: Tone
  text: string
}

const TONE_CLASS: Record<Tone, string> = {
  muted: 'text-terminal-muted',
  command: 'text-terminal-accent',
  sample: 'text-terminal-foreground',
  summary: 'text-terminal-gold',
  warning: 'text-terminal-warn',
}

function formatInterval(second: number): string {
  const start = (second - 1).toFixed(2)
  const end = second.toFixed(2)
  return `${start}-${end}`
}

export function IperfTerminal() {
  const { config, status, countdown, samples, observedMean, progress } = useExperiment()
  const scrollRef = useRef<HTMLDivElement>(null)

  const { lines, summary } = useMemo(() => {
    const output: Line[] = []
    const host = '192.168.1.10'
    const totalSeconds = config.duration.toFixed(2)
    const totalMB = samples.length ? samples[samples.length - 1].cumulativeMB : 0
    const mean = observedMean ?? 0

    const baseCommand = `$ iperf3 -c ${host} -t ${config.duration} -i 1`

    if (status === 'idle') {
      output.push({ key: 'cmd', tone: 'command', text: baseCommand })
      output.push({ key: 'idle-1', tone: 'muted', text: '// في انتظار بدء التجربة...' })
      output.push({ key: 'idle-2', tone: 'muted', text: '// اضغط «ابدأ التجربة» لعرض سجل الفترات (Interval) لكل ثانية.' })
      return { lines: output, summary: null }
    }

    output.push({ key: 'cmd', tone: 'command', text: baseCommand })
    output.push({ key: 'connect', tone: 'muted', text: `Connecting to host ${host}, port 5201` })

    if (status === 'countdown') {
      output.push({ key: 'cd-1', tone: 'muted', text: `[  4] local 192.168.1.42 port 51234 connected to ${host} port 5201` })
      output.push({ key: 'cd-2', tone: 'warning', text: `>> starting in ${countdown}...` })
      return { lines: output, summary: null }
    }

    output.push({ key: 'local', tone: 'muted', text: `[  4] local 192.168.1.42 port 51234 connected to ${host} port 5201` })
    output.push({ key: 'hdr-1', tone: 'muted', text: '[ ID] Interval           Transfer     Bitrate' })

    samples.forEach((sample) => {
      output.push({
        key: `s-${sample.second}`,
        tone: 'sample',
        text: `[  5] ${formatInterval(sample.second)}  sec  ${formatNumber(sample.transferMB, 2)} MBytes  ${formatNumber(sample.throughput, 2)} Mbits/sec`,
      })
    })

    if (status === 'paused') {
      output.push({ key: 'paused', tone: 'warning', text: '// تم الإيقاف المؤقت — اضغط «متابعة الاختبار» للاستكمال.' })
    }

    if (status === 'done' && samples.length > 0) {
      output.push({
        key: 'sum-sep',
        tone: 'muted',
        text: '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - -',
      })
      output.push({
        key: 'sum-1',
        tone: 'summary',
        text: `[  5]   0.00-${totalSeconds}  sec  ${formatNumber(totalMB, 2)} MBytes  ${formatNumber(mean, 2)} Mbits/sec  sender`,
      })
      output.push({
        key: 'sum-2',
        tone: 'summary',
        text: `[  5]   0.00-${totalSeconds}  sec  ${formatNumber(totalMB, 2)} MBytes  ${formatNumber(mean, 2)} Mbits/sec  receiver`,
      })
      output.push({ key: 'done', tone: 'muted', text: 'iperf Done.' })
    }

    output.push({ key: 'warn', tone: 'warning', text: '# محاكاة توضيحية — ليست قياسات حقيقية. لا تُنفَّذ أداة iperf3 فعلية.' })

    return {
      lines: output,
      summary:
        status === 'done'
          ? {
              totalMB,
              mean,
              totalSeconds,
            }
          : null,
    }
  }, [config.duration, status, countdown, samples, observedMean])

  useEffect(() => {
    const node = scrollRef.current
    if (!node) return
    node.scrollTop = node.scrollHeight
  }, [lines.length])

  return (
    <section className="panel overflow-hidden" aria-labelledby="terminal-title">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-terminal-foreground/10 text-terminal-accent">
            <Terminal className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id="terminal-title" className="text-sm font-semibold text-foreground">
              واجهة توضيحية تحاكي تطبيق iperf3
            </h3>
            <p className="text-[11px] text-muted-foreground">لا تُجري أي اختبار شبكة حقيقي</p>
          </div>
        </div>
        <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold-strong">
          محاكاة توضيحية — ليست قياسات حقيقية.
        </span>
      </div>

      <div className="bg-terminal px-4 py-3 sm:px-5">
        <div
          ref={scrollRef}
          dir="ltr"
          tabIndex={0}
          role="log"
          aria-label="سجل ناتج المحاكاة التوضيحية"
          className="no-scrollbar max-h-72 overflow-x-auto overflow-y-auto text-left font-mono text-[11.5px] leading-relaxed sm:text-[13px]"
        >
          {lines.map((line) => {
            const hasArabic = /[\u0600-\u06FF]/.test(line.text)
            return hasArabic ? (
              <div
                key={line.key}
                dir="rtl"
                className={`text-right font-sans whitespace-pre-wrap ${TONE_CLASS[line.tone]}`}
              >
                {line.text}
              </div>
            ) : (
              <div key={line.key} className={`whitespace-pre ${TONE_CLASS[line.tone]}`}>
                {line.text}
              </div>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border px-4 py-3 sm:px-5">
        {summary ? (
          <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
            <div>
              <div className="text-muted-foreground">إجمالي البيانات المنقولة</div>
              <div className="mono-num mt-0.5 text-base font-semibold text-foreground">
                {formatNumber(summary.totalMB, 2)} <span className="text-xs font-normal text-muted-foreground">MBytes</span>
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">متوسط معدل النقل</div>
              <div className="mono-num mt-0.5 text-base font-semibold text-foreground">
                {formatNumber(summary.mean, 2)} <span className="text-xs font-normal text-muted-foreground">Mbit/s</span>
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-muted-foreground">علاقة الوحدات</div>
              <div className="mono-num mt-0.5 text-xs text-muted-foreground">
                MBytes = Mbit/s × s ÷ 8
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="mono-num">0%</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div className="h-full rounded-full bg-terminal-accent transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <span className="mono-num">{Math.round(progress * 100)}%</span>
          </div>
        )}
      </div>
    </section>
  )
}
