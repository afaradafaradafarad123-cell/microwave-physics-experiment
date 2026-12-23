'use client'

import { useMemo, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  Bookmark,
  Columns2,
  Download,
  Play,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { exportHistoryCsv } from '@/lib/csv'
import { POSITION_LABEL, SIMULATION_LABEL, formatNumber } from '@/lib/simulation'
import type { SavedScenario } from '@/types/experiment'
import { cn } from '@/lib/utils'

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
  } catch {
    return iso
  }
}

function scrollToStage() {
  const target = document.getElementById('lab-stage')
  if (!target) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
}

function CompareRow({ label, first, second }: { label: string; first: string; second: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-t border-border py-2 text-center text-xs first:border-t-0 sm:text-sm">
      <span className="mono-num font-semibold text-foreground">{first}</span>
      <span className="text-muted-foreground">{label}</span>
      <span className="mono-num font-semibold text-foreground">{second}</span>
    </div>
  )
}

export function HistoryPanel() {
  const {
    history,
    storageAvailable,
    saveScenario,
    deleteScenario,
    replayScenario,
    compareIds,
    toggleCompare,
    clearCompare,
    config,
  } = useExperiment()
  const [name, setName] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const compared = useMemo(
    () => compareIds.map((id) => history.find((item) => item.id === id)).filter((item): item is SavedScenario => Boolean(item)),
    [compareIds, history],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const finalName = name.trim() || `سيناريو ${history.length + 1}`
    const saved = saveScenario(finalName)
    if (!saved) {
      setMessage('تعذّر حفظ السيناريو. تأكد من وجود اسم صالح ومن توفر مساحة تخزين محلية.')
      return
    }
    setName('')
    setMessage(`تم حفظ «${saved.name}» في سجل التجارب.`)
  }

  const handleExport = () => {
    const ok = exportHistoryCsv(history)
    setMessage(ok ? 'تم تصدير سجل التجارب بصيغة CSV بترميز UTF-8.' : 'لا توجد سيناريوهات لتصديرها بعد.')
  }

  const handleReplay = (item: SavedScenario) => {
    replayScenario(item)
    scrollToStage()
  }

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="history-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold-strong">
            <Bookmark className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="history-title" className="font-serif text-xl font-bold text-foreground">
              سجل التجارب المحفوظة
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              احفظ حتى {60} سيناريو محليًا على هذا الجهاز، ثم أعد تشغيلها أو قارن بين اثنين منها. كل نتيجة تحمل عبارة:
              <span className="font-medium text-foreground"> «{SIMULATION_LABEL}»</span>
            </p>
          </div>
        </div>
        <ActionButton variant="outline" size="sm" onClick={handleExport} disabled={history.length === 0}>
          <Download aria-hidden="true" />
          تصدير CSV
        </ActionButton>
      </div>

      {!storageAvailable ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-gold/50 bg-gold/10 px-3 py-2.5 text-xs leading-relaxed text-gold-strong">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          التخزين المحلي غير متاح في هذا المتصفح (قد يكون الوضع الخاص مفعّلًا). يمكنك متابعة التجربة والرسوم، لكن لن تُحفظ
          السيناريوهات بعد إغلاق الصفحة.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="scenario-name" className="sr-only">
          اسم السيناريو
        </label>
        <input
          id="scenario-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          placeholder={`اسم السيناريو (مثال: ${formatNumber(config.distance, 1)} m — ${config.microwaveOn ? 'ON' : 'OFF'})`}
          className="field-input flex-1"
        />
        <ActionButton type="submit" variant="accent" size="md" className="sm:w-auto">
          <Save aria-hidden="true" />
          حفظ السيناريو الحالي
        </ActionButton>
      </form>
      <div aria-live="polite" className="min-h-5">
        {message ? <p className="mt-1.5 text-xs text-muted-foreground">{message}</p> : null}
      </div>

      {compared.length === 2 ? (
        <div className="mt-4 rounded-xl border border-accent/45 bg-accent/[0.07] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Columns2 className="size-4 text-accent" aria-hidden="true" />
              مقارنة السيناريوهين المحددين
            </h4>
            <ActionButton variant="ghost" size="sm" onClick={clearCompare}>
              <X aria-hidden="true" />
              إلغاء التحديد
            </ActionButton>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3 text-center text-xs font-medium text-foreground">
            <span className="truncate">{compared[0].name}</span>
            <span className="truncate">{compared[1].name}</span>
          </div>
          <div className="mt-2">
            <CompareRow
              label="معدل النقل (Mbit/s)"
              first={formatNumber(compared[0].throughput, 2)}
              second={formatNumber(compared[1].throughput, 2)}
            />
            <CompareRow
              label="المسافة (m)"
              first={formatNumber(compared[0].distance, 1)}
              second={formatNumber(compared[1].distance, 1)}
            />
            <CompareRow label="الميكروويف" first={compared[0].microwaveOn ? 'ON' : 'OFF'} second={compared[1].microwaveOn ? 'ON' : 'OFF'} />
            <CompareRow
              label="موضع الميكروويف"
              first={POSITION_LABEL[compared[0].position]}
              second={POSITION_LABEL[compared[1].position]}
            />
            <CompareRow
              label="معامل التداخل I"
              first={formatNumber(compared[0].interference, 3)}
              second={formatNumber(compared[1].interference, 3)}
            />
          </div>
          <p className="mt-2 rounded-lg bg-background/50 px-3 py-2 text-center text-xs text-muted-foreground">
            الفرق في معدل النقل بين السيناريوهين:{' '}
            <span className="mono-num font-semibold text-foreground">
              {formatNumber(compared[0].throughput - compared[1].throughput, 2)} Mbit/s
            </span>
          </p>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            مقارنة بين نتائج محاكاة توضيحية — ليست قياسات حقيقية.
          </p>
        </div>
      ) : null}

      {history.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center">
          <Bookmark className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">لا توجد سيناريوهات محفوظة بعد</p>
          <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
            اضبط المسافة وحالة الميكروويف وموضعه، ثم اضغط «حفظ السيناريو الحالي» لتدوين نتيجة توضيحية في السجل. يمكنك بعدها
            المقارنة بين سيناريوهين أو إعادة تشغيل أحدهما.
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {history.map((item) => {
            const inCompare = compareIds.includes(item.id)
            return (
              <li
                key={item.id}
                className={cn(
                  'rounded-xl border border-border bg-background/40 p-3.5',
                  inCompare && 'border-accent/60 bg-accent/[0.06]',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-foreground">{item.name}</h4>
                    <p className="mono-num mt-0.5 text-[11px] text-muted-foreground">{formatDate(item.createdAt)}</p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                      item.microwaveOn
                        ? 'border-accent/50 bg-accent/10 text-foreground'
                        : 'border-border bg-muted text-muted-foreground',
                    )}
                  >
                    {item.microwaveOn ? 'ON' : 'OFF'}
                  </span>
                </div>

                <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                  <div className="flex items-baseline justify-between gap-1">
                    <dt className="text-muted-foreground">المسافة</dt>
                    <dd className="mono-num font-semibold text-foreground">{formatNumber(item.distance, 1)} m</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-1">
                    <dt className="text-muted-foreground">معدل النقل</dt>
                    <dd className="mono-num font-semibold text-primary">{formatNumber(item.throughput, 2)} Mbit/s</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-1">
                    <dt className="text-muted-foreground">المتوسط المولّد</dt>
                    <dd className="mono-num text-foreground">{formatNumber(item.observedThroughput, 2)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-1">
                    <dt className="text-muted-foreground">معامل I</dt>
                    <dd className="mono-num text-foreground">{formatNumber(item.interference, 3)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-[11px] text-muted-foreground">الموضع: {POSITION_LABEL[item.position]} · المدة: {item.duration} s</p>
                <p className="mt-1.5 text-[10.5px] leading-snug text-gold-strong">{item.label}</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionButton size="sm" variant="outline" onClick={() => handleReplay(item)} aria-label={`إعادة تشغيل ${item.name}`}>
                    <Play aria-hidden="true" />
                    إعادة التشغيل
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant={inCompare ? 'accent' : 'outline'}
                    onClick={() => toggleCompare(item.id)}
                    aria-pressed={inCompare}
                    aria-label={`${inCompare ? 'إزالة من المقارنة' : 'إضافة إلى المقارنة'}: ${item.name}`}
                  >
                    <Columns2 aria-hidden="true" />
                    {inCompare ? 'محدد للمقارنة' : 'أضف للمقارنة'}
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteScenario(item.id)}
                    aria-label={`حذف ${item.name}`}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    حذف
                  </ActionButton>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {history.length > 0 && compared.length < 2 ? (
        <p className="mt-3 text-[11px] text-muted-foreground">
          اختر سيناريوهين بزر «أضف للمقارنة» لعرض جدول المقارنة. المحدد حاليًا: {compared.length} من 2.
        </p>
      ) : null}
    </section>
  )
}
