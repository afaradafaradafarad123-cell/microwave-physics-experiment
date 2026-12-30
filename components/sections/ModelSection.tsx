import { Sigma, TriangleAlert } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { MathFormula } from '@/components/ui/math-formula'
import { WorkedExample } from './WorkedExample'
import { ASSUMPTIONS } from '@/data/studies'

const EQ_BASELINE = String.raw`T_{\text{off}}(d) = \max\left(8,\ \frac{72}{1 + 0.18\,(d-1)^{1.6}}\right)`
const EQ_INTERFERENCE = String.raw`I(r,s,p) = \min\Big(1,\ \max\big(0,\ 0.85\,e^{-\min(r,s)/1.6} + 0.35\,e^{-p/0.9}\big)\Big)`
const EQ_ON = String.raw`T_{\text{on}} = \max\big(0.1,\ T_{\text{off}}\cdot(1 - 0.98\,I)\big)`

const VARIABLES = [
  { symbol: 'd', name: 'المسافة بين الراوتر واللابتوب', unit: 'm', note: 'المتغير المستقل، 1 ≤ d ≤ 10.' },
  { symbol: 'T_off', name: 'معدل النقل عند إيقاف الميكروويف (خط الأساس)', unit: 'Mbit/s', note: 'يحسب من المعادلة الأولى.' },
  { symbol: 'r', name: 'المسافة من الميكروويف إلى اللابتوب', unit: 'm', note: 'يُؤخذ الأصغر بين r و s في حد أقرب جهاز (وزن 0.85).' },
  { symbol: 's', name: 'المسافة من الميكروويف إلى الراوتر', unit: 'm', note: 'يُؤخذ الأصغر بين r و s في حد أقرب جهاز (وزن 0.85).' },
  { symbol: 'p', name: 'أقصر مسافة عمودية من الميكروويف إلى قطعة المسار بين الراوتر واللابتوب', unit: 'm', note: 'إلى القطعة المستقيمة نفسها لا إلى مستقيمها اللامتناهي؛ وزن 0.35.' },
  { symbol: 'I', name: 'معامل التداخل التوضيحي', unit: 'بلا وحدة (0 – 1)', note: 'كلما اقترب من 1 زاد الأثر المفترض على معدل النقل.' },
  { symbol: 'T_on', name: 'معدل النقل عند تشغيل الميكروويف', unit: 'Mbit/s', note: 'لا يقل عن 0.1 Mbit/s بحكم المعادلة.' },
]

function EquationPanel({
  index,
  title,
  latex,
  description,
  ariaLabel,
}: {
  index: string
  title: string
  latex: string
  description: string
  ariaLabel: string
}) {
  return (
    <div data-reveal-item className="rounded-xl border border-border bg-background/40 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="mono-num flex size-6 items-center justify-center rounded-md bg-primary/10 text-[11px] font-bold text-primary">
          {index}
        </span>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2">
        <MathFormula latex={latex} description={ariaLabel} />
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">{description}</p>
    </div>
  )
}

export function ModelSection() {
  return (
    <section id="model" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="النموذج الرياضي"
          title="معادلات واضحة ومكشوفة"
          highlights={['واضحة ومكشوفة']}
          lead="النموذج المستخدم في المحاكاة مكتوب بالكامل هنا كي يستطيع القارئ إعادة الحساب بنفسه. الحساب الداخلي يتم بدقة كاملة، والتقريب يحدث فقط عند العرض."
        />

        <aside
          data-reveal="up"
          className="mt-6 flex items-start gap-3 rounded-xl border border-gold/50 bg-gold/10 p-4 text-sm leading-relaxed text-foreground sm:p-5"
        >
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold-strong" aria-hidden="true" />
          <p>
            <span className="font-semibold">تنبيه علمي جوهري:</span> هذه المعادلات نموذج تعليمي توضيحي صُمم لإظهار اتجاه
            العلاقة. المعاملات (72، 0.18، 0.85، 0.35، 0.98، 1.6، 0.9) ليست ثوابت تجريبية مُثبتة، والنموذج ليس
            قانونًا فيزيائيًا عامًا ولا يتنبأ بسلوك كل فرن ميكروويف. التداخل الحقيقي يعتمد على تدريع الفرن وتسريب الباب
            وخصائص الراوتر واتجاه الهوائيات والقناة والبيئة.
          </p>
        </aside>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
          <div className="min-w-0 space-y-4" data-reveal="group">
            <EquationPanel
              index="1"
              title="خط الأساس عند إيقاف الميكروويف"
              latex={EQ_BASELINE}
              description="كلما زادت المسافة d انخفض معدل النقل من 72 Mbit/s عند 1 m باتجاه قيمة دنيا مسموحة هي 8 Mbit/s، بسبب التخميد وتراجع جودة الإشارة."
              ariaLabel="معادلة خط الأساس: تي أوف لدي تساوي القيمة الكبرى من 8 و72 مقسومة على واحد زائد 0.18 مضروبة في دي ناقص واحد أس 1.6"
            />
            <EquationPanel
              index="2"
              title="معامل التداخل التوضيحي"
              latex={EQ_INTERFERENCE}
              description="مجموع دالتين أسيتين متناقصتين: قرب الميكروويف من أقرب جهاز بين اللابتوب والراوتر min(r, s)، وقربه من مسار الإشارة p. النتيجة محصورة بين 0 و1."
              ariaLabel="معادلة معامل التداخل: آي تساوي القيمة الصغرى من 1 والقيمة الكبرى من 0 و 0.85 في إي أس سالب الأصغر بين آر وإس على 1.6 زائد 0.35 في إي أس سالب بي على 0.9"
            />
            <EquationPanel
              index="3"
              title="معدل النقل عند تشغيل الميكروويف"
              latex={EQ_ON}
              description="التداخل يخفض خط الأساس بنسبة تصل افتراضيًا إلى 98% عندما يكون I = 1، مع حد أدنى قدره 0.1 Mbit/s. تُستخدم هذه القيمة فقط عندما تكون حالة الفرن ON."
              ariaLabel="معادلة معدل النقل عند التشغيل: تي أون تساوي القيمة الكبرى من 0.1 و تي أوف مضروبة في واحد ناقص 0.98 آي"
            />
          </div>

          <div data-reveal="up" className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Sigma className="size-5 text-electric" aria-hidden="true" />
              <h3 className="font-serif text-lg font-bold text-foreground">تعريف المتغيرات</h3>
            </div>
            <dl className="mt-3 divide-y divide-border">
              {VARIABLES.map((variable) => (
                <div key={variable.symbol} className="py-2.5">
                  <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span dir="ltr" className="mono-num rounded-md bg-muted px-1.5 py-0.5 text-xs font-bold text-foreground">
                      {variable.symbol}
                    </span>
                    <span className="text-sm font-medium text-foreground">{variable.name}</span>
                    <span className="mono-num text-[11px] text-muted-foreground">({variable.unit})</span>
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{variable.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <WorkedExample />

        <article className="panel mt-4 p-5 sm:p-6" aria-labelledby="assumptions-title">
          <h3 id="assumptions-title" className="font-serif text-xl font-bold text-foreground">
            افتراضات النموذج
          </h3>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {ASSUMPTIONS.map((assumption) => (
              <li key={assumption} className="flex gap-2.5 rounded-lg border border-border bg-background/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-electric" aria-hidden="true" />
                {assumption}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            عند الحساب: تُستخدم المسافات الفعلية بالإحداثيات، وتُطبَّق أقرب نقطة على القطعة المستقيمة للراوتر–اللابتوب
            (وليس المستقيم اللامتناهي). لا تُقرَّب القيم الوسيطة؛ التقريب يظهر في العرض فقط (خانة أو خانتان عشريتان حسب
            الحقل).
          </p>
        </article>
      </div>
    </section>
  )
}
