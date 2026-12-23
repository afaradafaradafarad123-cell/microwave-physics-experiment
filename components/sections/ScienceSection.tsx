import { Gauge, Radio, ShieldCheck, Signal, Waves, Wifi } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { backgroundConcepts } from '@/data/content'

const ICONS = {
  wave: Waves,
  wifi: Wifi,
  radio: Radio,
  shield: ShieldCheck,
  signal: Signal,
  gauge: Gauge,
} as const

const CAUSAL_CHAIN = [
  {
    title: 'نطاق مشترك',
    body: 'قنوات الواي فاي عند 2.4 GHz تعمل قرب 2.45 GHz، وهو التردد الذي تبثّ عنده أفران الميكروويف.',
  },
  {
    title: 'تسريب طاقة من الفرن',
    body: 'جزء ضئيل من طاقة الفرن يتسرب خارج باب الفرن رغم التدريع، خاصة أثناء عمل الفرن بالاستخدام العادي.',
  },
  {
    title: 'انخفاض جودة الإشارة',
    body: 'الطاقة المتسربة تختلط بإشارة الواي فاي فترفع الضجيج وتخفض نسبة الإشارة إلى الضجيج (SNR).',
  },
  {
    title: 'انخفاض معدل النقل',
    body: 'تحدث أخطاء في الحزم، فيخفض الراوتر معدل الإرسال ويعيد إرسال البيانات، فينخفض معدل النقل (Mbit/s).',
  },
]

export function ScienceSection() {
  return (
    <section id="science" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="الأساس العلمي"
          title="لماذا يتداخل الميكروويف مع الواي فاي؟"
          lead="شرح مبسّط للمفاهيم التي يحتاجها تفسير النتائج: الموجات، النطاق الترددي، التداخل، التخميد، والفرق بين قوة الإشارة ومعدل النقل."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {backgroundConcepts.map((concept) => {
            const Icon = ICONS[concept.icon]
            return (
              <article key={concept.key} className="panel flex flex-col p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-electric/10 text-electric">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground sm:text-base">{concept.title}</h3>
                    <p className="mono-num text-[10.5px] text-muted-foreground opacity-90" dir="ltr">
                      {concept.english}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{concept.body}</p>
              </article>
            )
          })}
        </div>

        <article className="panel mt-4 overflow-hidden">
          <div className="sci-grid-fine border-b border-border bg-background/40 px-5 py-4 sm:px-6">
            <h3 className="font-serif text-xl font-bold text-foreground">
              السلسلة السببية: من تسريب الفرن إلى انخفاض المعدل
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              هذه سلسلة خطوات متتابعة حقيقية (لا مجرد ترقيم شكلي). كل خطوة تعتمد على التي قبلها.
            </p>
          </div>
          <ol className="grid gap-0 md:grid-cols-2">
            {CAUSAL_CHAIN.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 border-b border-border p-5 last:border-b-0 sm:p-6 md:[&:nth-child(odd)]:border-e md:[&:nth-last-child(2)]:border-b-0"
              >
                <span className="mono-num flex size-9 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 text-sm font-bold text-violet">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">{step.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <aside className="panel-quiet mt-4 flex flex-col gap-3 p-5 text-sm leading-relaxed text-muted-foreground sm:flex-row sm:items-start sm:p-6">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold-strong" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-semibold text-foreground">قراءة متوازنة بلا تهويل</p>
            <p>
              وجود فرن ميكروويف لا يعني بالضرورة انخفاضًا حادًا في كل شبكة. يعتمد مقدار الأثر على تدريع الفرن وتسريب
              الباب، واتجاه هوائيات الراوتر، والقناة المستخدمة، والمسافة إلى اللابتوب، ووجود شبكات أخرى. لذلك تُقدَّم
              النتائج هنا كإطار تعليمي، لا كحكم عام على كل فرن أو كل شبكة.
            </p>
            <p>
              للتفريق الدقيق بين مفاهيم القياس: <span className="font-medium text-foreground">قوة الإشارة</span> تُقاس
              بـ dBm وتصف الشدة، بينما <span className="font-medium text-foreground">معدل النقل</span> يُقاس بـ
              Mbit/s ويصف البيانات الفعلية، و<span className="font-medium text-foreground">packets per second</span>{' '}
              وحدة معدل حزم تختلف عنهما.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
