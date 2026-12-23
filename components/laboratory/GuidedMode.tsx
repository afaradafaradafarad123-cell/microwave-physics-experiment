'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Compass, Play, X } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { ActionButton } from '@/components/ui/action-button'
import { cn } from '@/lib/utils'

interface GuideStep {
  title: string
  body: string
  anchor?: { href: string; label: string }
  action?: 'start'
}

const STEPS: GuideStep[] = [
  {
    title: 'اختر المسافة بين الراوتر واللابتوب',
    body: 'حرّك شريط المسافة بين 1 m و10 m بخطوة 0.5 m. لاحظ كيف يتحرك اللابتوب في المشهد ثلاثي الأبعاد وتتحدث القياسات فورًا.',
  },
  {
    title: 'اختر حالة الميكروويف',
    body: 'ابدأ بجعل الميكروويف OFF لتسجيل خط الأساس، ثم جرّب ON لمقارنة معدل النقل تحت التداخل.',
  },
  {
    title: 'حدد موضع الميكروويف',
    body: 'جرّب المواضع الأربعة: بجانب الراوتر، بين الجهازين، بجانب اللابتوب، وبعيدًا عن المسار المباشر.',
  },
  {
    title: 'ابدأ المحاكاة',
    body: 'اضغط «ابدأ التجربة» وراقب العدّ التنازلي ثم سجل الفترات في واجهة iperf3 التوضيحية.',
    action: 'start',
  },
  {
    title: 'راقب لوحة القياس الحية',
    body: 'تابع معدل النقل ومعامل التداخل I والفرق بين ON و OFF أثناء تقدم الاختبار.',
  },
  {
    title: 'راقب قوة الإشارة التقديرية ومعدل النقل لحظيًا',
    body: 'في لوحة القياس الحية تابع قوة إشارة Wi-Fi التقديرية (dBm) ومعدل النقل (Mbit/s) معًا. قيم dBm محسوبة من نموذج تعليمي مستقل وليست قراءة فعلية من كرت الشبكة.',
  },
  {
    title: 'اسحب الأجهزة في الخريطة ثنائية الأبعاد',
    body: 'بدّل إلى «خريطة 2D» أو انتقل إلى قسم الخريطة، واسحب الراوتر أو اللابتوب أو الميكروويف. لاحظ تحديث خريطة التداخل والمسافات والمشهد ثلاثي الأبعاد معًا.',
    anchor: { href: '#map', label: 'الانتقال إلى الخريطة التفاعلية' },
  },
  {
    title: 'قارن بين سيناريوهين واستخدم المساعد العلمي',
    body: 'في مختبر المقارنة A/B شغّل كل سيناريو ثم اضغط «قارن التجربتين»، واسأل «المساعد العلمي للمشروع» عن أي مفهوم.',
    anchor: { href: '#compare', label: 'الانتقال إلى المقارنة' },
  },
  {
    title: 'قارن الرسوم البيانية',
    body: 'انتقل إلى قسم الرسوم البيانية وشاهد منحنى المسافة، ومقارنة ON/OFF، وأثر المواضع الأربعة.',
    anchor: { href: '#charts', label: 'الانتقال إلى الرسوم البيانية' },
  },
  {
    title: 'اقرأ التفسير العلمي واحفظ النتيجة',
    body: 'راجع التفسير العلمي ثم احفظ السيناريو في سجل التجارب للمقارنة مع سيناريو آخر.',
    anchor: { href: '#interpretation', label: 'الانتقال إلى التفسير العلمي' },
  },
]

export function GuidedMode({ onExit }: { onExit: () => void }) {
  const { start, status } = useExperiment()
  const [index, setIndex] = useState(0)
  const [completed, setCompleted] = useState<boolean[]>(() => STEPS.map(() => false))
  const step = STEPS[index]
  const doneCount = completed.filter(Boolean).length

  const goTo = (next: number) => {
    setCompleted((previous) => {
      const copy = [...previous]
      copy[index] = true
      return copy
    })
    setIndex(Math.max(0, Math.min(STEPS.length - 1, next)))
  }

  return (
    <section className="panel border-primary/35 p-4 sm:p-5" aria-labelledby="guided-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Compass className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="guided-title" className="font-serif text-lg font-bold text-foreground">
              الوضع الموجّه — الخطوة {index + 1} من {STEPS.length}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              أُنجزت {doneCount} من {STEPS.length} خطوات · يمكنك الخروج في أي وقت
            </p>
          </div>
        </div>
        <ActionButton variant="ghost" size="sm" onClick={onExit} aria-label="إنهاء الوضع الموجّه">
          <X aria-hidden="true" />
          إنهاء الوضع الموجّه
        </ActionButton>
      </div>

      <ol className="mt-4 flex items-center gap-1.5" aria-label="تقدم الخطوات">
        {STEPS.map((item, stepIndex) => {
          const isCurrent = stepIndex === index
          const isDone = completed[stepIndex]
          return (
            <li key={item.title} className="flex-1">
              <button
                type="button"
                onClick={() => setIndex(stepIndex)}
                aria-label={`الخطوة ${stepIndex + 1}: ${item.title}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'group flex h-2.5 w-full items-center rounded-full transition-colors',
                  isCurrent ? 'bg-primary' : isDone ? 'bg-accent' : 'bg-muted hover:bg-muted-foreground/40',
                )}
              >
                <span className="sr-only">{isDone ? 'مكتملة' : isCurrent ? 'الحالية' : 'لاحقة'}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-4 rounded-xl border border-border bg-background/40 p-4">
        <h4 className="text-base font-semibold text-foreground">{step.title}</h4>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {step.action === 'start' ? (
            <ActionButton
              size="sm"
              onClick={() => {
                start()
                goTo(index + 1)
              }}
              disabled={status === 'countdown'}
            >
              <Play aria-hidden="true" />
              تشغيل المحاكاة الآن
            </ActionButton>
          ) : null}
          {step.anchor ? (
            <a
              href={step.anchor.href}
              onClick={() => goTo(index)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              {step.anchor.label}
              <ArrowLeft className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <ActionButton
          variant="outline"
          size="sm"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="الخطوة السابقة"
        >
          <ArrowRight aria-hidden="true" />
          السابق
        </ActionButton>
        <span className="mono-num text-xs text-muted-foreground">
          {index + 1} / {STEPS.length}
        </span>
        {index === STEPS.length - 1 ? (
          <ActionButton size="sm" variant="accent" onClick={onExit}>
            <Check aria-hidden="true" />
            إنهاء الوضع الموجّه
          </ActionButton>
        ) : (
          <ActionButton size="sm" onClick={() => goTo(index + 1)} aria-label="الخطوة التالية">
            التالي
            <ArrowLeft aria-hidden="true" />
          </ActionButton>
        )}
      </div>
    </section>
  )
}
