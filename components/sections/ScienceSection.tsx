import { Gauge, Radio, ShieldCheck, Signal, Waves, Wifi } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { CausalStory } from './CausalStory'
import { backgroundConcepts } from '@/data/content'

const ICONS = {
  wave: Waves,
  wifi: Wifi,
  radio: Radio,
  shield: ShieldCheck,
  signal: Signal,
  gauge: Gauge,
} as const

export function ScienceSection() {
  return (
    <section id="science" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="الأساس العلمي"
          title="لماذا يتداخل الميكروويف مع الواي فاي؟"
          highlights={['الميكروويف', 'الواي فاي']}
          lead="شرح مبسّط للمفاهيم التي يحتاجها تفسير النتائج: الموجات، النطاق الترددي، التداخل، التخميد، والفرق بين قوة الإشارة ومعدل النقل."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal="group">
          {backgroundConcepts.map((concept) => {
            const Icon = ICONS[concept.icon]
            return (
              <article key={concept.key} data-reveal-item className="panel flex flex-col p-5">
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

        <CausalStory />

        <aside
          data-reveal="up"
          className="panel-quiet mt-4 flex flex-col gap-3 p-5 text-sm leading-relaxed text-muted-foreground sm:flex-row sm:items-start sm:p-6"
        >
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold-strong" aria-hidden="true" />
          <div className="space-y-2" data-reveal="paragraphs">
            <p data-reveal-para className="font-semibold text-foreground">
              قراءة متوازنة بلا تهويل
            </p>
            <p data-reveal-para>
              وجود فرن ميكروويف لا يعني بالضرورة انخفاضًا حادًا في كل شبكة. يعتمد مقدار الأثر على تدريع الفرن وتسريب
              الباب، واتجاه هوائيات الراوتر، والقناة المستخدمة، والمسافة إلى اللابتوب، ووجود شبكات أخرى. لذلك تُقدَّم
              النتائج هنا كإطار تعليمي، لا كحكم عام على كل فرن أو كل شبكة.
            </p>
            <p data-reveal-para>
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
