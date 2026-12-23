import { AlertTriangle, Eye } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { LIMITATIONS } from '@/data/studies'

const REAL_ERROR_SOURCES = [
  'ضجيج خلفي من شبكات الجيران وأجهزة البلوتوث والأجهزة الذكية في النطاق نفسه.',
  'تغير بيئة الغرفة: الأجسام والأشخاص والهاتف الموجود قرب اللابتوب.',
  'توقيت بدء وإيقاف الفرن أو أداة القياس بين المحاولات.',
  'اختلاف المسافة الفعلية بمقدار بسيط عن المعلنة عند إعادة الوضع.',
  'ارتفاع الجهازين واتجاه الهوائيات وقوة إرسال الراوتر.',
  'استخدام الأداة عبر TCP أو UDP وبإعدادات مختلفة لكل محاولة.',
]

export function LimitationsSection() {
  return (
    <section id="limitations" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="القيود ومصادر الخطأ"
          title="ما لا يستطيع هذا البحث تقديمه"
          highlights={['هذا البحث']}
          lead="الشفافية العلمية تبدأ بتسمية الحدود. ما يلي قيود النموذج والمحاكاة، ثم مصادر الخطأ المتوقعة في تجربة حقيقية."
        />

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
          <div className="grid gap-3 sm:grid-cols-2" data-reveal="group">
            {LIMITATIONS.map((item) => (
              <article key={item.title} data-reveal-item className="panel p-4 sm:p-5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-gold-strong" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">{item.body}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside data-reveal="up" className="panel h-fit p-5 sm:p-6" aria-labelledby="error-sources-title">
            <div className="flex items-center gap-2.5">
              <Eye className="size-5 text-electric" aria-hidden="true" />
              <h3 id="error-sources-title" className="font-serif text-lg font-bold text-foreground">
                مصادر خطأ محتملة في تجربة حقيقية
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5">
              {REAL_ERROR_SOURCES.map((source) => (
                <li key={source} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-electric" aria-hidden="true" />
                  {source}
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl border border-border bg-background/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
              للتقليل من هذه المصادر: كرّر كل قياس ثلاث مرات على الأقل، ثبّت كل ما يمكن تثبيته، ودوّن الظروف الجوية
              والبيئية وقت القياس.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}
