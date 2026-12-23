import { ClipboardList, ShieldCheck, Sparkles } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { SAFETY_RULES, methodologySteps } from '@/data/content'

export function MethodologySection() {
  return (
    <section id="method" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="المنهجية"
        title="كيف تُجرى التجربة الحقيقية بأمان؟"
        highlights={['التجربة الحقيقية']}
        lead="خطوات مقترحة لتنفيذ التجربة فعليًا باستخدام iperf3 الحقيقية وفرن ميكروويف منزلي بالاستخدام الطبيعي فقط."
      />

      <div
        data-reveal="up"
        className="mt-6 flex items-start gap-3 rounded-xl border border-primary/35 bg-primary/[0.06] p-4 text-sm leading-relaxed text-foreground sm:p-5"
      >
        <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          <span className="font-semibold">تمييز مهم:</span> ما يجري في المختبر أعلى الصفحة هو محاكاة تعليمية، أما الخطوات
          أدناه فهي خطة مقترحة لتجربة حقيقية يمكنك تنفيذها بنفسك وقياس أرقام فعلية. لا تخلط نتائج هذه بذاك.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <ol className="grid gap-3 sm:grid-cols-2" data-active-list data-reveal="group">
          {methodologySteps.map((step) => (
            <li
              key={step.order}
              data-reveal-item
              className="panel flex flex-col p-4 transition-[border-color,box-shadow,background-color] duration-300 data-[active=true]:border-primary/50 data-[active=true]:bg-card data-[active=true]:shadow-[0_22px_46px_-32px_var(--primary)]"
            >
              <div className="flex items-center gap-2.5">
                <span className="mono-num flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                  {step.order}
                </span>
                <h3 className="text-sm font-semibold text-foreground sm:text-[15px]">{step.title}</h3>
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">{step.body}</p>
              <p className="mt-3 rounded-lg bg-muted/60 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">نصيحة: </span>
                {step.tip}
              </p>
            </li>
          ))}
        </ol>

        <div className="space-y-4">
          <aside data-reveal="up" className="panel border-destructive/40 p-5" aria-labelledby="safety-title">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-5 text-destructive" aria-hidden="true" />
              <h3 id="safety-title" className="font-serif text-lg font-bold text-foreground">
                قواعد السلامة
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5">
              {SAFETY_RULES.map((rule) => (
                <li key={rule} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive" aria-hidden="true" />
                  {rule}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              التداخل المُقاس في تجربة حقيقية ينتج عن التسريب غير المتعمد من الفرن. أي عبث بتدريع الباب قد يزيد التسريب
              ويعرضك للخطر، وهو أمر مرفوض تمامًا.
            </p>
          </aside>

          <aside data-reveal="up" className="panel p-5" aria-labelledby="real-vs-sim-title">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="size-5 text-gold-strong" aria-hidden="true" />
              <h3 id="real-vs-sim-title" className="font-serif text-lg font-bold text-foreground">
                مقارنة سريعة: تجربة حقيقية ↔ محاكاة
              </h3>
            </div>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-medium text-foreground">تجربة حقيقية</dt>
                <dd className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  راوتر ولابتوب وفرن فعلي + أداة iperf3 + تكرار القياسات + ظروف بيئية حقيقية (ضجيج، جدران، أجهزة أخرى).
                </dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">المحاكاة في هذا الموقع</dt>
                <dd className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  معادلات رياضية شفافة + ضجيج ±6% شكلي في واجهة iperf3 التوضيحية + مشهد ثلاثي الأبعاد يطابق الإحداثيات.
                  لا يوجد أي جهاز حقيقي ولا أي قياس فعلي.
                </dd>
              </div>
            </dl>
            <p className="mt-3 rounded-lg bg-gold/10 px-3 py-2 text-[11px] leading-relaxed text-gold-strong">
              لا يُنصح أبدًا بمقارنة أرقام المحاكاة رقمًا برقم مع قياس حقيقي؛ المقارنة الصحيحة تكون في الاتجاه والسلوك.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}
