'use client'

import { Check, Microwave, Pause, Play, RotateCcw } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { cn } from '@/lib/utils'
import {
  DISTANCE_MAX,
  DISTANCE_MIN,
  DISTANCE_STEP,
  DURATION_OPTIONS,
  POSITION_OPTIONS,
  formatNumber,
} from '@/lib/simulation'

const STATUS_TEXT: Record<string, string> = {
  idle: 'جاهزة للبدء',
  countdown: 'عدّ تنازلي',
  running: 'قيد التشغيل',
  paused: 'متوقفة مؤقتًا',
  done: 'مكتملة',
}

export function ControlPanel() {
  const {
    config,
    status,
    progress,
    countdown,
    setDistance,
    setMicrowaveOn,
    setPosition,
    setDuration,
    start,
    pause,
    reset,
    isCustomLayout,
    resetLayout,
  } = useExperiment()

  const isActive = status === 'running' || status === 'paused'
  const primaryLabel =
    status === 'running'
      ? 'إيقاف مؤقت'
      : status === 'paused'
        ? 'متابعة الاختبار'
        : status === 'done'
          ? 'إعادة الاختبار'
          : status === 'countdown'
            ? `جارٍ البدء خلال ${countdown}...`
            : 'ابدأ التجربة'

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="controls-title">
      <div className="flex items-center justify-between gap-3">
        <h3 id="controls-title" className="font-serif text-xl font-bold text-foreground">
          لوحة التحكم
        </h3>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
            status === 'running' || status === 'countdown'
              ? 'border-primary/40 bg-primary/10 text-primary'
              : status === 'paused'
                ? 'border-gold/60 bg-gold/10 text-gold-strong'
                : status === 'done'
                  ? 'border-accent/40 bg-accent/10 text-foreground'
                  : 'border-border bg-muted text-muted-foreground',
          )}
        >
          <span
            className={cn(
              'size-1.5 rounded-full',
              status === 'running' || status === 'countdown'
                ? 'animate-pulse bg-primary'
                : status === 'done'
                  ? 'bg-accent'
                  : 'bg-muted-foreground',
            )}
            aria-hidden="true"
          />
          {STATUS_TEXT[status]}
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="distance-range" className="text-sm font-medium text-foreground">
              المسافة بين الراوتر واللابتوب
            </label>
            <output
              htmlFor="distance-range"
              className="mono-num rounded-lg bg-muted px-2.5 py-1 text-base font-semibold text-primary"
            >
              {formatNumber(config.distance, 1)} m
            </output>
          </div>
          <input
            id="distance-range"
            type="range"
            min={DISTANCE_MIN}
            max={DISTANCE_MAX}
            step={DISTANCE_STEP}
            value={config.distance}
            onChange={(event) => setDistance(Number(event.target.value))}
            aria-valuetext={`${formatNumber(config.distance, 1)} مترًا`}
            className="mt-3 h-11 w-full cursor-pointer"
          />
          <div className="mono-num flex justify-between px-0.5 text-[11px] text-muted-foreground" aria-hidden="true">
            <span>1 m</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
            <span>6</span>
            <span>7</span>
            <span>8</span>
            <span>9</span>
            <span>10 m</span>
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground" id="microwave-state-label">
            <Microwave className="size-4 text-accent" aria-hidden="true" />
            حالة الميكروويف
          </div>
          <div
            role="radiogroup"
            aria-labelledby="microwave-state-label"
            className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-muted p-1.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={!config.microwaveOn}
              onClick={() => setMicrowaveOn(false)}
              className={cn(
                'min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors',
                !config.microwaveOn
                  ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              OFF — متوقف
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={config.microwaveOn}
              onClick={() => setMicrowaveOn(true)}
              className={cn(
                'min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors',
                config.microwaveOn ? 'bg-accent text-accent-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              ON — يعمل
            </button>
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-medium text-foreground" id="microwave-position-label">
              موضع الميكروويف
            </div>
            {isCustomLayout ? (
              <button
                type="button"
                onClick={resetLayout}
                className="min-h-8 rounded-lg border border-gold/50 bg-gold/10 px-2.5 text-[11px] font-medium text-gold-strong transition-colors hover:bg-gold/20"
              >
                استعادة التهيئة القياسية
              </button>
            ) : null}
          </div>
          {isCustomLayout ? (
            <p className="mt-1.5 rounded-lg bg-gold/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-gold-strong">
              الأجهزة في موضع مخصص (تم سحبها في الخريطة أو المشهد). اختيار موضع قياسي أدناه يعيد ترتيب الأجهزة،
              والمسافات الحالية محسوبة من الإحداثيات الفعلية.
            </p>
          ) : null}
          <div role="radiogroup" aria-labelledby="microwave-position-label" className="mt-2.5 grid gap-2">
            {POSITION_OPTIONS.map((option) => {
              const active = !isCustomLayout && config.position === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPosition(option.value)}
                  className={cn(
                    'flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-sm transition-colors',
                    active
                      ? 'border-accent/70 bg-accent/10 text-foreground'
                      : 'border-border bg-background/30 text-muted-foreground hover:border-accent/40 hover:text-foreground',
                  )}
                >
                  <span>{option.label}</span>
                  <Check className={cn('size-4 shrink-0 text-accent', active ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                </button>
              )
            })}
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <div className="text-sm font-medium text-foreground" id="duration-label">
            مدة المحاكاة
          </div>
          <div
            role="radiogroup"
            aria-labelledby="duration-label"
            className="mt-2.5 grid grid-cols-3 gap-2"
          >
            {DURATION_OPTIONS.map((value) => {
              const active = config.duration === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDuration(value)}
                  className={cn(
                    'min-h-11 rounded-xl border text-sm font-semibold transition-colors mono-num',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background/30 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {value} s
                </button>
              )
            })}
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <div className="grid grid-cols-2 gap-2">
            <ActionButton
              onClick={() => (status === 'running' ? pause() : start())}
              disabled={status === 'countdown'}
              aria-label={primaryLabel}
              className="col-span-2"
            >
              {status === 'running' ? (
                <Pause aria-hidden="true" />
              ) : status === 'paused' ? (
                <Play aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
              {primaryLabel}
            </ActionButton>
            <ActionButton variant="outline" onClick={reset} disabled={status === 'idle'} className="col-span-2" aria-label="إعادة تعيين التجربة">
              <RotateCcw aria-hidden="true" />
              إعادة تعيين التجربة
            </ActionButton>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>تقدّم الاختبار</span>
              <span className="mono-num">{Math.round(progress * 100)}%</span>
            </div>
            <div
              className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="تقدّم الاختبار"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
            >
              <div
                className={cn('h-full rounded-full transition-[width] duration-300', isActive ? 'bg-primary' : 'bg-accent')}
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            اختصارات لوحة المفاتيح:{' '}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">Space</kbd> بدء/إيقاف،{' '}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">R</kbd> إعادة تعيين،{' '}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">F</kbd> ملء الشاشة.
          </p>
        </div>
      </div>
    </section>
  )
}
