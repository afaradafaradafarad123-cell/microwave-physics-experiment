'use client'

import {
  BookOpen,
  ClipboardList,
  FileText,
  FlaskConical,
  GraduationCap,
  ListChecks,
  Sigma,
  TriangleAlert,
} from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { MathFormula } from '@/components/ui/math-formula'
import { PrintButton } from '@/components/ui/print-button'
import { publishedStudies, references, ASSUMPTIONS, LIMITATIONS } from '@/data/studies'
import { CONTROLLED_VARIABLES, OBJECTIVES, SAFETY_RULES, methodologySteps } from '@/data/content'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { SIMULATION_LABEL, formatNumber } from '@/lib/simulation'

const EQ_OFF = String.raw`T_{\text{off}}(d) = \max\left(8,\ \frac{72}{1 + 0.18\,(d-1)^{1.6}}\right)`
const EQ_I = String.raw`I(r,s,p) = \min\Big(1,\ \max\big(0,\ 0.85e^{-\min(r,s)/1.6}+0.35e^{-p/0.9}\big)\Big)`
const EQ_ON = String.raw`T_{\text{on}} = \max\big(0.1,\ T_{\text{off}}\cdot(1-0.98I)\big)`

function Block({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: typeof BookOpen
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <article className={`panel min-w-0 p-5 sm:p-6 ${className ?? ''}`}>
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold-strong">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <h3 className="font-serif text-lg font-bold text-foreground">{title}</h3>
      </div>
      <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </article>
  )
}

export function TeacherModeSection() {
  const { config, metrics, positionLabel } = useExperiment()
  const onValue = Math.max(0.1, metrics.baseline * (1 - 0.98 * metrics.interference))
  const delta = onValue - metrics.baseline
  const deltaPct = metrics.baseline > 0 ? (delta / metrics.baseline) * 100 : 0
  const bigNumbers = [
    { label: 'المسافة d', value: formatNumber(metrics.distance, 1), unit: 'm' },
    { label: 'الميكروويف', value: config.microwaveOn ? 'ON' : 'OFF', unit: positionLabel },
    { label: 'معدل النقل OFF', value: formatNumber(metrics.baseline, 1), unit: 'Mbit/s' },
    { label: 'معدل النقل ON', value: formatNumber(onValue, 1), unit: 'Mbit/s' },
    {
      label: 'الفرق ON − OFF',
      value: `${delta > 0 ? '+' : ''}${formatNumber(delta, 1)}`,
      unit: `Mbit/s (${formatNumber(deltaPct, 1)}%)`,
    },
    { label: 'قوة الإشارة التقديرية', value: formatNumber(metrics.signal.estimateDbm, 0), unit: 'dBm' },
  ]
  return (
    <section id="teacher" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="وضع المعلم"
            title="ملخص بحثي جاهز للمراجعة والتصدير"
            lead="لوحة مختصرة تجمع كل عناصر البحث في مكان واحد: السؤال، المتغيرات، النموذج، الافتراضات، الأدلة المنشورة، المنهجية، القيود، والمراجع."
          />
          <div className="flex flex-wrap gap-2">
            <a
              href="#report"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background/60 px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <FileText className="size-4" aria-hidden="true" />
              فتح التقرير الكامل
            </a>
            <PrintButton label="تصدير ملخص بحثي (PDF / طباعة)" variant="primary" />
          </div>
        </div>

        {/* Presentation strip: the live numbers, large and uncluttered. */}
        <div className="mt-8 rounded-2xl border border-border bg-background/60 p-4 sm:p-6" aria-label="أرقام العرض الحالية">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p dir="ltr" className="font-sans text-xs font-bold tracking-[0.28em] text-electric">
              MICROWAVE LAB
            </p>
            <p className="text-[11px] font-medium text-gold-strong">{SIMULATION_LABEL}</p>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {bigNumbers.map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-card px-3 py-3 text-center">
                <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
                <dd className="mono-num mt-1 text-3xl font-bold text-foreground sm:text-4xl">{item.value}</dd>
                <dd className="mt-0.5 truncate text-[11px] text-muted-foreground" title={item.unit}>
                  {item.unit}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">
            أرقام حية من إعدادات المختبر الحالية — محاكاة توضيحية، وقوة الإشارة تقديرية من النموذج التعليمي وليست
            قراءة فعلية.
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <Block icon={GraduationCap} title="بطاقة البحث والمتغيرات">
            <p className="font-serif text-base leading-relaxed font-bold text-foreground sm:text-lg">
              «كيف تؤثر المسافة بين راوتر الواي فاي واللابتوب على معدل نقل البيانات (Mbit/s) في شبكة 2.4 GHz، مع إيقاف
              الميكروويف وتشغيله؟»
            </p>
            <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-background/40 p-3">
                <dt className="text-muted-foreground">المتغير المستقل</dt>
                <dd className="mt-1 font-semibold text-foreground">المسافة بين الراوتر واللابتوب (m) — 1 إلى 10 m</dd>
              </div>
              <div className="rounded-lg border border-border bg-background/40 p-3">
                <dt className="text-muted-foreground">المتغير التابع</dt>
                <dd className="mt-1 font-semibold text-foreground">معدل نقل البيانات (Mbit/s)</dd>
              </div>
              <div className="rounded-lg border border-border bg-background/40 p-3 sm:col-span-2">
                <dt className="text-muted-foreground">المقارنة الرئيسية والمتغيرات المضبوطة</dt>
                <dd className="mt-1 font-semibold text-foreground">الميكروويف OFF ↔ ON</dd>
                <dd className="mt-1.5 text-[11px] text-muted-foreground">
                  {CONTROLLED_VARIABLES.map((item) => `${item.name} (${item.value})`).join(' · ')}
                </dd>
              </div>
            </dl>
            <ul className="mt-3 space-y-1.5 text-xs">
              {OBJECTIVES.map((objective, index) => (
                <li key={objective} className="flex gap-2">
                  <span className="mono-num font-semibold text-primary">{index + 1}.</span>
                  {objective}
                </li>
              ))}
            </ul>
          </Block>

          <Block icon={Sigma} title="النموذج الرياضي (توضيحي)">
            <div className="space-y-2">
              <div className="rounded-lg bg-background/50 px-3 py-1.5">
                <MathFormula latex={EQ_OFF} description="معادلة خط الأساس" className="!py-1.5 text-sm" />
              </div>
              <div className="rounded-lg bg-background/50 px-3 py-1.5">
                <MathFormula latex={EQ_I} description="معادلة معامل التداخل" className="!py-1.5 text-sm" />
              </div>
              <div className="rounded-lg bg-background/50 px-3 py-1.5">
                <MathFormula latex={EQ_ON} description="معادلة معدل النقل عند التشغيل" className="!py-1.5 text-sm" />
              </div>
            </div>
            <p className="mt-3 text-xs">
              r: الميكروويف ← اللابتوب · s: الميكروويف ← الراوتر · p: أقصر مسافة من الميكروويف إلى قطعة المسار بين
              الجهازين. جميع المعاملات افتراضات تعليمية وليست ثوابت تجريبية.
            </p>
          </Block>

          <Block icon={TriangleAlert} title="افتراضات المحاكاة وحدودها">
            <ul className="list-inside space-y-1.5 text-xs">
              {ASSUMPTIONS.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-gold-strong" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded-lg bg-gold/10 px-3 py-2 text-xs text-gold-strong">
              المحاكاة ليست قانونًا فيزيائيًا ولا قياسًا حقيقيًا، ومخرجاتها لا تُثبت الفرضية.
            </p>
          </Block>

          <Block icon={FlaskConical} title="الدراسات المنشورة (أرقام كما وردت)">
            <ul className="space-y-3 text-xs">
              {publishedStudies.map((study) => (
                <li key={study.id} className="rounded-lg border border-border bg-background/40 p-3">
                  <p className="font-semibold text-foreground">{study.title}</p>
                  <p className="mt-0.5 text-muted-foreground">
                    {study.authors} — {study.venue}
                  </p>
                  <p className="mt-1.5 text-muted-foreground">
                    {study.findings.map((finding) => `${finding.label}: ${finding.value}`).join(' · ')}
                  </p>
                  <p className="mt-1.5 text-[11px] text-gold-strong">
                    وحدة القياس: {study.metric}
                  </p>
                </li>
              ))}
            </ul>
          </Block>

          <Block icon={ClipboardList} title="المنهجية المقترحة (تجربة حقيقية)">
            <ol className="grid gap-1.5 text-xs sm:grid-cols-2">
              {methodologySteps.map((step) => (
                <li key={step.order} className="flex gap-2">
                  <span className="mono-num font-semibold text-primary">{step.order}.</span>
                  {step.title}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs">
              <span className="font-semibold text-foreground">السلامة: </span>
              {SAFETY_RULES.slice(0, 3).join(' ')}
            </p>
          </Block>

          <Block icon={ListChecks} title="القيود العلمية الأساسية">
            <ul className="space-y-2 text-xs">
              {LIMITATIONS.slice(0, 5).map((item) => (
                <li key={item.title}>
                  <span className="font-semibold text-foreground">{item.title}: </span>
                  {item.body}
                </li>
              ))}
            </ul>
          </Block>

          <Block icon={BookOpen} title="المراجع" className="lg:col-span-2">
            <ol className="grid gap-2 text-xs md:grid-cols-2">
              {references.map((reference, index) => (
                <li key={reference.id} className="flex gap-2">
                  <span className="mono-num font-semibold text-gold-strong">[{index + 1}]</span>
                  <span>
                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-foreground underline underline-offset-2 hover:text-electric"
                    >
                      {reference.title}
                    </a>{' '}
                    — {reference.authors}, {reference.details}.
                  </span>
                </li>
              ))}
            </ol>
          </Block>
        </div>
      </div>
    </section>
  )
}
