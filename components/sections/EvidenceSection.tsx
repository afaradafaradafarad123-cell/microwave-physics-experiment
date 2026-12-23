import { BookOpenCheck, ExternalLink, FlaskConical, ShieldAlert } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { publishedStudies } from '@/data/studies'

const COMPARISON_ROWS = [
  {
    id: 'study-a',
    name: 'الدراسة A — Mahanti وآخرون',
    context: '6 أجهزة 2.4 GHz في بيئة قياس',
    metric: 'Mbit/s',
    finding:
      'أفران الميكروويف من أشد المصادر؛ المعدل قد يصل إلى الصفر قرب الفرن؛ نحو 25% انخفاض عند 25 m؛ الصوت نحو 75% انخفاض عند القرب؛ الفيديو نحو 10% فقط عند المسافات الأبعد',
  },
  {
    id: 'study-b',
    name: 'الدراسة B — Wi-Fi Planet',
    context: 'Cisco Aironet 350، 100 mW، فرن GoldStar 1200 W، 2450 MHz، القناة 9',
    metric: 'packets per second (pps)',
    finding:
      'OFF: 667 · ON: 90 عند 1 ft (انخفاض أكثر من 85%)، 178 عند 8 ft، 260 عند 20 ft · مسح القنوات 1–11: 660، 658، 655، 651، 643، 574، 434، 258، 178، 191، 210 (الأسوأ 8–11)',
  },
  {
    id: 'study-c',
    name: 'الدراسة C — Peter S. Manohar',
    context: '216 قياسًا في مشروع علمي مدرسي، 2010',
    metric: 'Mb/s',
    finding: 'الميكروويف: 54 ← 24 Mb/s · ثلاثة جدران: 54 ← 11 Mb/s · الفرن التقليدي: لا تأثير مُبلَّغ عنه',
  },
]

export function EvidenceSection() {
  return (
    <section id="evidence" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="الأدلة المنشورة"
        title="دراسات منشورة عن التداخل"
        lead="هذه أرقام ونتائج من مصادر منشورة، تُعرض كما وردت. تبقى منفصلة تمامًا عن أرقام المحاكاة التوضيحية في هذا الموقع."
      />

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-gold/45 bg-gold/10 p-4 text-sm leading-relaxed text-foreground sm:p-5">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold-strong" aria-hidden="true" />
        <p>
          <span className="font-semibold">فصل صريح بين نوعين من المعرفة:</span> ما يلي قيم مَنشورة لدراسات لها شروطها
          التجريبية الخاصة، ولا تُقارن مباشرة بنتائج المحاكاة في هذا الموقع، ولا يُخلط بينها وبين وحدات قياس مختلفة.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {publishedStudies.map((study) => (
          <article key={study.id} className="panel flex flex-col p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                <FlaskConical className="size-3.5" aria-hidden="true" />
                دراسة منشورة
              </span>
              <span className="mono-num text-[11px] text-muted-foreground">{study.year}</span>
            </div>

            <h3 className="mt-3 font-serif text-lg leading-snug font-bold text-foreground">
              <a
                href={study.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border underline-offset-4 transition-colors hover:text-electric hover:decoration-electric"
              >
                {study.title}
              </a>
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {study.authors} · {study.venue}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{study.focus}</p>

            <dl className="mt-4 space-y-2">
              {study.findings.map((finding) => (
                <div key={finding.label} className="rounded-lg border border-border bg-background/40 px-3 py-2">
                  <dt className="text-[11px] text-muted-foreground">{finding.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">{finding.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4">
              <h4 className="text-[11px] font-semibold text-muted-foreground">شروط التجربة كما وردت</h4>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-muted-foreground">
                {study.conditions.map((condition) => (
                  <li key={condition} className="flex gap-1.5">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-gold-strong" aria-hidden="true" />
                    {condition}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">وحدة القياس:</span> {study.metric}
              <br />
              <span className="font-semibold text-foreground">تنبيه:</span> {study.caution}
            </div>

            <a
              href={study.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-electric underline-offset-4 hover:underline"
            >
              فتح المصدر الأصلي
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>

      <article className="panel mt-4 overflow-hidden" aria-labelledby="studies-comparison-title">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <h3 id="studies-comparison-title" className="flex items-center gap-2 font-serif text-xl font-bold text-foreground">
            <BookOpenCheck className="size-5 text-electric" aria-hidden="true" />
            مقارنة الدراسات المنشورة
          </h3>
          <span className="text-[11px] text-muted-foreground">لكل دراسة سياقها ووحدتها — لا مقارنة عددية مباشرة</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-right text-sm">
            <caption className="sr-only">مقارنة بين الدراسات المنشورة الثلاث من حيث السياق ووحدة القياس والنتائج</caption>
            <thead>
              <tr className="bg-muted/60 text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-medium">الدراسة</th>
                <th scope="col" className="px-4 py-3 font-medium">السياق التجريبي</th>
                <th scope="col" className="px-4 py-3 font-medium">وحدة القياس</th>
                <th scope="col" className="px-4 py-3 font-medium">أبرز النتائج المُبلَّغ عنها</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.id} className="border-t border-border align-top">
                  <th scope="row" className="px-4 py-3.5 text-sm font-semibold text-foreground">
                    {row.name}
                  </th>
                  <td className="px-4 py-3.5 text-xs leading-relaxed text-muted-foreground">{row.context}</td>
                  <td className="px-4 py-3.5">
                    <span className="mono-num inline-block rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                      {row.metric}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs leading-relaxed text-muted-foreground">{row.finding}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-5 py-3 text-xs leading-relaxed text-muted-foreground">
          ملاحظة منهجية: نتائج الدراسة B بوحدة packets per second ولا تُحوَّل إلى Mbit/s دون معلومات إضافية عن حجم الحزم.
          ولا تُدمج قيم الدراسة C (Mb/s) مع أرقام هذه المحاكاة.
        </p>
        <div className="border-t border-border px-5 py-4">
          <h4 className="text-sm font-semibold text-foreground">
            مسح قنوات الدراسة B أثناء تشغيل الميكروويف (packets per second)
          </h4>
          <div dir="ltr" className="mt-3 flex items-end gap-1.5" role="img" aria-label="رسم أعمدة لمسح القنوات من 1 إلى 11، الأسوأ على القنوات 8 إلى 11">
            {[660, 658, 655, 651, 643, 574, 434, 258, 178, 191, 210].map((pps, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-1">
                <span className="mono-num text-[10px] text-muted-foreground">{pps}</span>
                <div
                  className={`w-full rounded-t ${index >= 7 ? 'bg-red-500/80' : 'bg-electric/70'}`}
                  style={{ height: `${Math.max(8, (pps / 660) * 110)}px` }}
                />
                <span className="mono-num text-[10px] text-muted-foreground">ch{index + 1}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">القنوات 8–11 هي الأكثر تضررًا كما نُشر في الدراسة B.</p>
        </div>
      </article>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="panel p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-foreground">
            مرجع السلامة — أفران الميكروويف (FDA)
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            تعمل أفران الميكروويف المنزلية عادةً قرب تردد <span className="mono-num font-medium text-foreground">2.45 GHz</span>،
            وهو قريب من نطاق الواي فاي 2.4 GHz. التصميم الجيد للباب والشبكة المعدنية (مبدأ قفص فارادي) يقلل تسرّب الطاقة
            إلى الخارج، ولذلك فإن حالة الفرن وتصنيمه يلعبان دورًا مهمًا في مقدار التداخل وفي السلامة معًا.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            لذلك: لا يُفتح الفرن ولا يُعدَّل تدريعه، ويُستخدم فقط حسب التعليمات. عدم وجود تداخل ملحوظ لا يعني وجود خطر،
            والعكس صحيح.
          </p>
          <a
            href="https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-electric underline-offset-4 hover:underline"
          >
            FDA — Microwave Ovens
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </article>

        <article className="panel p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-foreground">
            أبحاث إضافية — نمذجة احتمالية للتداخل
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            ورقة <span dir="ltr" className="font-medium text-foreground">Stochastic Modeling of Microwave Oven Interference in WLANs</span>{' '}
            (Nassar, Lin, and Evans — ICC 2011) تصف انبعاثات فرن الميكروويف كعملية احتمالية متغيرة زمنيًا داخل نطاق
            2.4 GHz، وهي زاوية لا يعالجها نموذج المسافات الثابت في هذا الموقع.
          </p>
          <a
            href="http://users.ece.utexas.edu/~bevans/papers/2011/microwave/WiFiInterferenceICC2011Paper.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-electric underline-offset-4 hover:underline"
          >
            ورقة ICC 2011 (PDF)
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          <h4 className="mt-4 text-xs font-semibold text-muted-foreground">مرجع الأداة</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            واجهة iperf3 في المختبر تحاكي شكل مخرجات الأداة الحقيقية فقط؛ للاطلاع على التوثيق الرسمي:{' '}
            <a
              href="https://software.es.net/iperf/invoking.html"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-electric underline underline-offset-2"
            >
              ESnet iperf3 documentation
            </a>
            .
          </p>
        </article>
      </div>
    </section>
  )
}
