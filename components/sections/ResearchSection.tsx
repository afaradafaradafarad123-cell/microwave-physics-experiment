import { Gauge, Microwave, Ruler, Target, SlidersHorizontal, CheckCircle2 } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { CONTROLLED_VARIABLES, OBJECTIVES } from '@/data/content'

const VARIABLES = [
  {
    icon: Ruler,
    label: 'المتغير المستقل',
    title: 'المسافة',
    value: '1 – 10 m',
    body: 'المسافة بين الراوتر واللابتوب، وتُقاس بالمتر بخطوة 0.5 m ضمن المدى 1–10 m.',
    accent: 'text-electric',
  },
  {
    icon: Gauge,
    label: 'المتغير التابع',
    title: 'معدل نقل البيانات',
    value: 'Mbit/s',
    body: 'كمية البيانات المنقولة فعليًا خلال زمن محدد. تُقاس بوحدة Mbit/s، وليست MBytes ولا packets per second.',
    accent: 'text-gold-strong',
  },
  {
    icon: Microwave,
    label: 'المقارنة الرئيسية',
    title: 'الميكروويف OFF مقابل ON',
    value: 'OFF / ON',
    body: 'نقارن خط الأساس عند إيقاف الفرن بمعدل النقل عند تشغيله بالاستخدام الطبيعي في أربعة مواضع مختلفة.',
    accent: 'text-accent',
  },
]

export function ResearchSection() {
  return (
    <section id="research" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="التصميم البحثي"
        title="سؤال البحث والمتغيرات"
        lead="يبدأ البحث من سؤال واضح قابل للقياس، ثم يفصل بين ما نتحكم فيه وما نراقبه وما نغيّره عمدًا."
      />

      <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/40 bg-gold/[0.07] px-3.5 py-1.5 text-[11px] font-medium text-gold-strong sm:text-xs">
        <span>إعداد الطالب: عبدالرحمن هشام</span>
        <span dir="ltr" className="font-sans tracking-wide text-muted-foreground">
          Abd Al-Rahman Hisham
        </span>
      </p>

      <figure className="sci-grid panel mt-8 overflow-hidden">
        <div className="bg-card/70 p-5 sm:p-8 lg:p-10">
          <figcaption className="eyebrow">سؤال البحث</figcaption>
          <blockquote className="mt-4 font-serif text-fluid-title leading-snug font-bold text-foreground">
            «كيف تؤثر المسافة بين راوتر الواي فاي واللابتوب على معدل نقل البيانات (Mbit/s) في شبكة بتردد 2.4 GHz، مع
            إيقاف الميكروويف وتشغيله؟»
          </blockquote>
          <p dir="ltr" className="mt-5 max-w-3xl border-t border-border pt-4 text-left text-xs leading-relaxed text-muted-foreground sm:text-sm">
            How does the distance between a Wi-Fi router and a laptop affect data throughput (Mbit/s) on a 2.4 GHz
            network while a microwave oven is switched off and on?
          </p>
        </div>
      </figure>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_1fr] [&>*]:min-w-0">
        <article className="panel p-5 sm:p-6" aria-labelledby="objectives-title">
          <div className="flex items-center gap-2.5">
            <Target className="size-5 text-electric" aria-hidden="true" />
            <h3 id="objectives-title" className="font-serif text-xl font-bold text-foreground">
              أهداف البحث
            </h3>
          </div>
          <ol className="mt-4 space-y-3">
            {OBJECTIVES.map((objective, index) => (
              <li key={objective} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                <span className="mono-num mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-electric/10 text-xs font-semibold text-electric">
                  {index + 1}
                </span>
                <span>{objective}</span>
              </li>
            ))}
          </ol>
        </article>

        <article className="panel p-5 sm:p-6" aria-labelledby="variables-title">
          <h3 id="variables-title" className="font-serif text-xl font-bold text-foreground">
            متغيرات الدراسة
          </h3>
          <div className="mt-4 grid gap-3">
            {VARIABLES.map((variable) => {
              const Icon = variable.icon
              return (
                <div key={variable.label} className="rounded-xl border border-border bg-background/40 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Icon className={`size-4 ${variable.accent}`} aria-hidden="true" />
                      {variable.label}
                    </span>
                    <span className="mono-num rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                      {variable.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">{variable.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{variable.body}</p>
                </div>
              )
            })}
          </div>
        </article>
      </div>

      <article className="panel mt-4 p-5 sm:p-6" aria-labelledby="controlled-title">
        <div className="flex items-start gap-2.5">
          <SlidersHorizontal className="mt-1 size-5 shrink-0 text-gold-strong" aria-hidden="true" />
          <div>
            <h3 id="controlled-title" className="font-serif text-xl font-bold text-foreground">
              المتغيرات المضبوطة
            </h3>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              تبقى ثابتة في جميع القياسات. لو تغيّر أحدها بين قياس وآخر لاختلط أثره بأثر المسافة أو الميكروويف، ولا يمكن
              عزو الفرق إلى المتغير المستقل.
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CONTROLLED_VARIABLES.map((variable) => (
            <div key={variable.name} className="rounded-xl border border-border bg-background/40 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-foreground">{variable.name}</h4>
                <span className="mono-num shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {variable.value}
                </span>
              </div>
              <p className="mt-1.5 flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-gold-strong" aria-hidden="true" />
                {variable.why}
              </p>
            </div>
          ))}
        </div>
      </article>
    </section>
  )
}
