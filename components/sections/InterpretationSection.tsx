'use client'

import { Lightbulb, MapPin, Ruler, Wifi } from 'lucide-react'
import { useExperiment } from '@/components/providers/ExperimentProvider'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { formatNumber } from '@/lib/simulation'

const NOTES = [
  {
    icon: Ruler,
    title: 'أثر المسافة',
    body: 'عند إيقاف الميكروويف ينخفض معدل النقل بسلاسة مع زيادة المسافة: من 72 Mbit/s عند 1 m إلى نحو 10.2 Mbit/s عند 10 m. السبب المبدئي هو التخميد وتراجع جودة الإشارة وزيادة إعادة الإرسال.',
  },
  {
    icon: Wifi,
    title: 'أثر تشغيل الميكروويف',
    body: 'عند تشغيل الفرن يُضرب خط الأساس في المعامل (1 − 0.98·I). يكون الأثر أكبر عندما يقترب الفرن من أقرب جهاز (الوزن 0.85) ومن مسار الإشارة (0.35)، معايرةً على أبحاث منشورة: شبه منعدم عند القرب الشديد ويخف تدريجيًا مع البعد.',
  },
  {
    icon: MapPin,
    title: 'لماذا يختلف الموضع؟',
    body: 'الفرن بين الجهازين يقع أقرب ما يمكن إلى مسار الإشارة (p صغيرة)، والفرن بجانب اللابتوب يزيد r مباشرة، أما الفرن البعيد عن المسار فيبقى أثره محدودًا لأن كل المسافات الثلاث أكبر.',
  },
]

export function InterpretationSection() {
  const { config, metrics, positionLabel, isCustomLayout } = useExperiment()
  const isOn = config.microwaveOn
  const placement = isCustomLayout ? 'في موضع مخصص' : `في موضع (${positionLabel})`

  return (
    <section id="interpretation" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="التفسير العلمي"
        title="كيف نقرأ هذه النتائج؟"
        lead="ربط النموذج بالمفاهيم الفيزيائية وبالأدلة المنشورة، مع قراءة فورية للسيناريو الحالي في المختبر."
      />

      <article data-reveal="up" className="panel mt-8 overflow-hidden border-primary/30">
        <div className="sci-grid-fine border-b border-border bg-background/40 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-foreground">
              <Lightbulb className="size-5 text-gold-strong" aria-hidden="true" />
              قراءة السيناريو الحالي
            </h3>
            <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold-strong">
              محاكاة توضيحية — ليست قياسات حقيقية
            </span>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-foreground sm:text-base">
            {isOn ? (
              <>
                عند مسافة <span className="mono-num font-semibold">{formatNumber(metrics.distance, 2)} m</span> يكون خط
                الأساس (الميكروويف OFF) مساويًا لـ{' '}
                <span className="mono-num font-semibold">{formatNumber(metrics.baseline, 2)} Mbit/s</span>. مع تشغيل
                الميكروويف {placement} يبلغ معامل التداخل التوضيحي I ≈{' '}
                <span className="mono-num font-semibold">{formatNumber(metrics.interference, 3)}</span>، فينخفض معدل
                النقل المحاكى إلى{' '}
                <span className="mono-num font-semibold text-primary">{formatNumber(metrics.throughput, 2)} Mbit/s</span>{' '}
                — أي انخفاضًا بنسبة{' '}
                <span className="mono-num font-semibold">{formatNumber(metrics.degradationPct, 1)}%</span> مقارنة بخط
                الأساس.
              </>
            ) : (
              <>
                الميكروويف متوقف حاليًا، لذلك يساوي معدل النقل المحاكى خط الأساس:{' '}
                <span className="mono-num font-semibold text-primary">
                  {formatNumber(metrics.throughput, 2)} Mbit/s
                </span>{' '}
                عند مسافة <span className="mono-num font-semibold">{formatNumber(metrics.distance, 2)} m</span>. فعّل
                الميكروويف في لوحة التحكم لترى أثر التداخل بعينه، ثم بدّل موضعه للمقارنة. تذكّر أن قوة الإشارة المعروضة
                في لوحة القياس الحية قيمة تقديرية من النموذج التعليمي بوحدة dBm وليست قراءة فعلية من كرت الشبكة.
              </>
            )}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            هذه القراءة مبنية على النموذج التوضيحي فقط. في تجربة حقيقية قد تختلف القيمة جذريًا حسب الفرن والغرفة والقناة
            واتجاه الهوائي.
          </p>
        </div>
      </article>

      <div className="mt-4 grid gap-4 md:grid-cols-3" data-reveal="group">
        {NOTES.map((note) => {
          const Icon = note.icon
          return (
            <article key={note.title} data-reveal-item className="panel p-5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent/10 text-violet">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-semibold text-foreground">{note.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{note.body}</p>
            </article>
          )
        })}
      </div>

      <article className="panel mt-4 p-5 sm:p-6">
        <h3 className="font-serif text-xl font-bold text-foreground">العلاقة بالأدلة المنشورة</h3>
        <div className="mt-3 grid gap-4 text-sm leading-relaxed text-muted-foreground lg:grid-cols-2" data-reveal="paragraphs">
          <p data-reveal-para>
            يتفق الاتجاه العام في النموذج مع ما وصفته الدراسة A من أن أفران الميكروويف من أكثر مصادر التداخل إزعاجًا في
            نطاق 2.4 GHz وأن الأثر يشتد مع القرب. لكن الاتفاق في <span className="font-medium text-foreground">الاتجاه</span>{' '}
            لا يعني تطابق الأرقام: الدراسة A قاست عند 25 m وسجّلت انخفاضًا بنحو 25% في سياقها، بينما نموذجنا هنا تعليمي
            ومبني على مسافات صغيرة.
          </p>
          <p data-reveal-para>
            الدراسة B استخدمت <span className="font-medium text-foreground">packets per second</span> ولذلك لا تُقارن
            بأرقام Mbit/s إطلاقًا. الدراسة C قارنت أثر الميكروويف (54 ← 24 Mb/s) بأثر ثلاثة جدران (54 ← 11 Mb/s)، وهو
            تذكير مهم بأن التخميد عبر العوائق قد يكون أكبر من أثر التداخل نفسه في بعض الإعدادات.
          </p>
        </div>
        <p
          data-reveal="up"
          className="mt-4 rounded-xl border border-border bg-muted/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground"
        >
          الخلاصة: المحاكاة أداة تعليمية لاستكشاف العلاقة، وتتفق مع الفرضية في اتجاهها ضمن السيناريوهات المختبرة، لكنها
          لا تُثبت الفرضية علميًا. إثبات الفرضية يتطلب قياسات حقيقية متكررة ومضبوطة.
        </p>
      </article>
    </section>
  )
}
