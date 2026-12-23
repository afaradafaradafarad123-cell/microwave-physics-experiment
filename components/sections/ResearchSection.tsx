import { CheckCircle2, SlidersHorizontal, Target } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { VariablesStory } from './VariablesStory'
import { ScrollText } from '@/components/motion/ScrollText'
import { CONTROLLED_VARIABLES, OBJECTIVES } from '@/data/content'

const RESEARCH_QUESTION =
  '«كيف تؤثر المسافة بين راوتر الواي فاي واللابتوب على معدل نقل البيانات (Mbit/s) في شبكة بتردد 2.4 GHz، مع إيقاف الميكروويف وتشغيله؟»'

export function ResearchSection() {
  return (
    <section id="research" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="التصميم البحثي"
        title="سؤال البحث والمتغيرات"
        lead="يبدأ البحث من سؤال واضح قابل للقياس، ثم يفصل بين ما نتحكم فيه وما نراقبه وما نغيّره عمدًا."
      />

      <p
        data-reveal="up"
        className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/40 bg-gold/[0.07] px-3.5 py-1.5 text-[11px] font-medium text-gold-strong sm:text-xs"
      >
        <span>إعداد الطالب: عبدالرحمن هشام</span>
        <span dir="ltr" className="font-sans tracking-wide text-muted-foreground">
          Abd Al-Rahman Hisham
        </span>
      </p>

      <figure className="sci-grid panel mt-8 overflow-hidden">
        <div className="bg-card/70 p-5 sm:p-8 lg:p-10">
          <figcaption className="eyebrow" data-reveal="up">
            سؤال البحث
          </figcaption>
          <blockquote className="mt-4 font-serif text-fluid-title leading-snug font-bold text-foreground">
            <ScrollText
              as="p"
              text={RESEARCH_QUESTION}
              highlights={['معدل نقل البيانات (Mbit/s)', '2.4 GHz', 'إيقاف الميكروويف وتشغيله']}
            />
          </blockquote>
          <p
            data-reveal="up"
            dir="ltr"
            className="mt-5 max-w-3xl border-t border-border pt-4 text-left text-xs leading-relaxed text-muted-foreground sm:text-sm"
          >
            How does the distance between a Wi-Fi router and a laptop affect data throughput (Mbit/s) on a 2.4 GHz
            network while a microwave oven is switched off and on?
          </p>
        </div>
      </figure>

      <div className="mt-8 grid gap-4 lg:grid-cols-[0.82fr_1.18fr] [&>*]:min-w-0">
        <article className="panel p-5 sm:p-6" aria-labelledby="objectives-title">
          <div className="flex items-center gap-2.5">
            <Target className="size-5 text-electric" aria-hidden="true" />
            <h3 id="objectives-title" className="font-serif text-xl font-bold text-foreground">
              أهداف البحث
            </h3>
          </div>
          <ol className="mt-4 space-y-1.5" data-active-list data-reveal="group">
            {OBJECTIVES.map((objective, index) => (
              <li
                key={objective}
                data-reveal-item
                className="flex gap-3 rounded-xl px-2 py-2 text-sm leading-relaxed text-muted-foreground transition-colors duration-300 data-[active=true]:bg-electric/[0.08] data-[active=true]:text-foreground"
              >
                <span className="mono-num mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-electric/10 text-xs font-semibold text-electric">
                  {index + 1}
                </span>
                <span>{objective}</span>
              </li>
            ))}
          </ol>
        </article>

        <VariablesStory />
      </div>

      <article className="panel mt-4 p-5 sm:p-6" aria-labelledby="controlled-title">
        <div className="flex items-start gap-2.5">
          <SlidersHorizontal className="mt-1 size-5 shrink-0 text-gold-strong" aria-hidden="true" />
          <div>
            <h3 id="controlled-title" className="font-serif text-xl font-bold text-foreground" data-reveal="up">
              المتغيرات المضبوطة
            </h3>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground" data-reveal="up">
              تبقى ثابتة في جميع القياسات. لو تغيّر أحدها بين قياس وآخر لاختلط أثره بأثر المسافة أو الميكروويف، ولا يمكن
              عزو الفرق إلى المتغير المستقل.
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-reveal="group">
          {CONTROLLED_VARIABLES.map((variable) => (
            <div
              key={variable.name}
              data-reveal-item
              className="rounded-xl border border-border bg-background/40 p-3.5"
            >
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
