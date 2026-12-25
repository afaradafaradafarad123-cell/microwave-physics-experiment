'use client'

import { Download } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { exportReportCsv } from '@/lib/csv'
import { MathFormula } from '@/components/ui/math-formula'
import { PrintButton } from '@/components/ui/print-button'
import { StaticCurveSvg } from '@/components/charts/StaticCurveSvg'
import { ASSUMPTIONS, LIMITATIONS, publishedStudies, references } from '@/data/studies'
import { CONTROLLED_VARIABLES, OBJECTIVES, SAFETY_RULES, methodologySteps } from '@/data/content'
import { POSITION_LABEL, SIGNAL_MODEL, SIMULATION_LABEL, computeMetrics, formatNumber } from '@/lib/simulation'

const EQ_OFF = String.raw`T_{\text{off}}(d) = \max\left(8,\ \frac{72}{1 + 0.18\,(d-1)^{1.6}}\right)`
const EQ_I = String.raw`I(r,s,p) = \min\Big(1,\ \max\big(0,\ 0.85e^{-\min(r,s)/1.6}+0.35e^{-p/0.9}\big)\Big)`
const EQ_ON = String.raw`T_{\text{on}} = \max\big(0.1,\ T_{\text{off}}\cdot(1-0.98I)\big)`
const EQ_RSSI = String.raw`\mathrm{RSSI}_{\text{est}}(d) = \mathrm{RSSI}_{\text{ref}} - 10\,n\,\log_{10}\!\left(\frac{d}{d_{\text{ref}}}\right) - L_{\text{interference}}`

const SAMPLE_DISTANCES = [1, 2, 4, 6, 8, 10]

const SIM_ROWS = SAMPLE_DISTANCES.map((distance) => {
  const off = computeMetrics({ distance, microwaveOn: false, position: 'beside-router' })
  const on = computeMetrics({ distance, microwaveOn: true, position: 'beside-router' })
  return {
    distance,
    off: off.baseline,
    on: on.throughput,
    interference: on.interference,
    reduction: on.degradationPct,
    signal: on.signal.estimateDbm,
  }
})

function ReportHeading({ number, children }: { number: number; children: React.ReactNode }) {
  return (
    <h2 className="mt-7 flex items-baseline gap-2 border-b border-border pb-1.5 font-serif text-xl font-bold text-foreground first:mt-0">
      <span className="mono-num text-gold-strong">{number}.</span>
      {children}
    </h2>
  )
}

export function ReportSection() {
  return (
    <section id="report" className="wrap py-14 sm:py-20">
      <div className="report-outer mx-auto max-w-4xl">
        <div className="no-print flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="التقرير البحثي"
            title="نسخة أكاديمية جاهزة للطباعة وتصدير PDF"
            lead="تقرير كامل بتنسيق A4 واتجاه من اليمين إلى اليسار. زر الطباعة يُظهر هذا التقرير فقط دون بقية عناصر الموقع."
          />
          <div className="flex flex-wrap gap-2">
            <PrintButton label="طباعة / تنزيل التقرير (PDF)" variant="primary" className="no-print shrink-0" />
            <button
              type="button"
              onClick={() =>
                exportReportCsv(
                  SIM_ROWS.map((row) => ({
                    distance: row.distance,
                    off: row.off,
                    on: row.on,
                    interference: row.interference,
                    reductionPct: row.reduction,
                    signalOnDbm: row.signal,
                  })),
                )
              }
              className="no-print inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-background/60 px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Download className="size-4" aria-hidden="true" />
              تصدير جدول النتائج CSV
            </button>
          </div>
        </div>

        <article
          id="research-report"
          className="report-sheet panel mt-8 bg-card p-6 text-foreground sm:p-10"
          aria-label="التقرير البحثي الكامل"
        >
          <header className="text-center">
            <p dir="ltr" className="font-sans text-sm font-bold tracking-[0.28em] text-electric sm:text-base">
              MICROWAVE LAB
            </p>
            <p className="mt-1 text-xs font-medium tracking-wide text-gold-strong sm:text-sm">
              مشروع بحث علمي — مادة الفيزياء
            </p>
            <p className="mt-1 text-xs text-muted-foreground">الصف الثاني الثانوي — البكالوريا المصرية</p>
            <div className="mx-auto mt-4 h-px w-24 bg-gold" aria-hidden="true" />
            <h1 className="mx-auto mt-4 max-w-2xl font-serif text-2xl leading-snug font-bold text-foreground sm:text-3xl">
              تداخل الموجات الكهرومغناطيسية وأثره على معدل نقل البيانات في شبكات Wi‑Fi بتردد 2.4 GHz
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              دراسة استقصائية تربط المسافة بين الراوتر واللابتوب وبين تشغيل فرن الميكروويف أو إيقافه
            </p>

            <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-2xl border border-gold/50 bg-gold/[0.08] px-6 py-4">
              <span className="text-[11px] text-muted-foreground">إعداد الطالب</span>
              <span className="mt-1 font-serif text-2xl font-bold text-gold-strong sm:text-3xl">عبدالرحمن هشام</span>
              <span dir="ltr" className="mt-0.5 font-sans text-[11px] font-medium tracking-[0.16em] text-muted-foreground">
                Abd Al-Rahman Hisham
              </span>
              <span className="mt-1 text-[11px] text-muted-foreground">الصف الثاني الثانوي — البكالوريا المصرية</span>
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">ديسمبر 2026</p>
            <p className="mx-auto mt-3 max-w-xl rounded-lg border border-gold/40 bg-gold/10 px-3 py-2 text-[11px] font-medium text-foreground">
              {SIMULATION_LABEL} جميع الأرقام في هذا التقرير ناتجة عن نموذج رياضي تعليمي، وليست قياسات iperf3 حقيقية.
            </p>
          </header>

          <div className="mt-8 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            <ReportHeading number={1}>الملخص</ReportHeading>
            <p>
              يهدف هذا البحث إلى استكشاف العلاقة بين المسافة الفاصلة بين راوتر الواي فاي واللابتوب في نطاق 2.4 GHz ومعدل
              نقل البيانات (Mbit/s)، وكذلك أثر تشغيل فرن الميكروويف قرب مسار الإشارة. بُني مختبر تفاعلي يحسب النتائج من
              نموذج رياضي توضيحي شفاف، ويوضح المشهد ثلاثي الأبعاد إحداثيات الأجهزة بدقة. تشير نتائج المحاكاة إلى أن معدل
              النقل ينخفض بزيادة المسافة، وأن تشغيل الميكروويف قريبًا من اللابتوب أو بين الجهازين يقلل معدل النقل أكثر
              من تشغيله بعيدًا عن المسار. تتفق هذه الاتجاهات مع ما وصفته دراسات منشورة، مع التأكيد على أن المحاكاة أداة
              تعليمية وليست إثباتًا علميًا، وأن اختبار الفرضية يتطلب قياسات حقيقية مضبوطة.
            </p>

            <ReportHeading number={2}>سؤال البحث</ReportHeading>
            <blockquote className="rounded-xl border border-border bg-muted/40 p-4 font-serif text-base leading-relaxed font-bold text-foreground">
              «كيف تؤثر المسافة بين راوتر الواي فاي واللابتوب على معدل نقل البيانات (Mbit/s) في شبكة بتردد 2.4 GHz، مع
              إيقاف الميكروويف وتشغيله؟»
            </blockquote>

            <ReportHeading number={3}>هدف البحث</ReportHeading>
            <ul className="list-disc space-y-1.5 pr-5 marker:text-gold-strong">
              {OBJECTIVES.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>

            <ReportHeading number={4}>الخلفية العلمية</ReportHeading>
            <p>
              تعمل شبكات Wi-Fi في نطاق 2.4 GHz، ويعمل فرن الميكروويف قرب 2.45 GHz، لذلك قد يتسرب جزء صغير من طاقة
              الفرن إلى القنوات نفسها التي تستخدمها الشبكة. عندما تصل هذه الطاقة إلى مستقبِل اللابتوب ترتفع نسبة
              أخطاء الحزم، فيعيد الراوتر واللابتوب إرسال البيانات أكثر، فينخفض معدل النقل الفعلي (Mbit/s). وفي الوقت
              نفسه تضعف الإشارة المستقبَلة كلما زادت المسافة بين الراوتر واللابتوب بسبب فقد المسار، فتقل قوة الإشارة
              التقديرية (dBm) ويتراجع معدل النقل حتى دون أي مصدر تداخل. يفصل هذا البحث بين الأثرين: أثر المسافة وحده
              (الميكروويف OFF)، والأثر الإضافي لتشغيل الميكروويف (ON) في مواضع مختلفة حول مسار الإشارة، مع مقارنة
              الاتجاهات بما نشرته الدراسات العلمية دون نقل أرقامها إلى هذه المحاكاة.
            </p>

            <ReportHeading number={5}>المتغيرات</ReportHeading>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-muted/60 text-right text-[11px] text-muted-foreground sm:text-xs">
                    <th scope="col" className="px-3 py-2 font-medium">نوع المتغير</th>
                    <th scope="col" className="px-3 py-2 font-medium">التعريف</th>
                    <th scope="col" className="px-3 py-2 font-medium">الوحدة / القيمة</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-border">
                    <th scope="row" className="px-3 py-2 text-right font-semibold text-foreground">المستقل</th>
                    <td className="px-3 py-2">المسافة بين الراوتر واللابتوب</td>
                    <td className="mono-num px-3 py-2">1 – 10 m (خطوة 0.5 m)</td>
                  </tr>
                  <tr className="border-t border-border">
                    <th scope="row" className="px-3 py-2 text-right font-semibold text-foreground">التابع</th>
                    <td className="px-3 py-2">معدل نقل البيانات</td>
                    <td className="mono-num px-3 py-2">Mbit/s</td>
                  </tr>
                  <tr className="border-t border-border">
                    <th scope="row" className="px-3 py-2 text-right font-semibold text-foreground">المقارنة الرئيسية</th>
                    <td className="px-3 py-2">حالة فرن الميكروويف</td>
                    <td className="px-3 py-2">OFF مقابل ON</td>
                  </tr>
                  <tr className="border-t border-border">
                    <th scope="row" className="px-3 py-2 text-right font-semibold text-foreground">المضبوطة</th>
                    <td className="px-3 py-2" colSpan={2}>
                      {CONTROLLED_VARIABLES.map((item) => `${item.name}: ${item.value}`).join(' · ')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <ReportHeading number={6}>ظروف التجربة (المحاكاة)</ReportHeading>
            <ul className="list-disc space-y-1.5 pr-5 marker:text-gold-strong">
              <li>شبكة Wi-Fi بتردد 2.4 GHz، والمسافة بين الراوتر واللابتوب من 1 إلى 10 m بخطوة 0.5 m.</li>
              <li>حالتان للميكروويف: OFF (خط الأساس) وON، وأربعة مواضع: بجانب الراوتر، بين الجهازين، بجانب اللابتوب، بعيدًا عن المسار المباشر.</li>
              <li>مدة كل تشغيل محاكاة 5 أو 10 أو 15 ثانية (الافتراضي 10 ثوانٍ)، بقراءة محاكاة واحدة كل ثانية.</li>
              <li>جدول النتائج في هذا التقرير عند موضع «{POSITION_LABEL['beside-router']}» ما لم يُذكر غير ذلك.</li>
              <li>كل القيم محاكاة توضيحية من النموذج الرياضي — ليست قياسات حقيقية ولا قراءات iperf3 فعلية.</li>
            </ul>

            <ReportHeading number={7}>النموذج الرياضي</ReportHeading>
            <p>
              يُحسب خط الأساس أولًا بدلالة المسافة d، ثم يُحسب معامل التداخل I من ثلاث مسافات هندسية، ثم يُحسب معدل النقل
              عند تشغيل الميكروويف:
            </p>
            <div className="mt-3 space-y-2 rounded-xl border border-border bg-muted/40 p-3">
              <MathFormula latex={EQ_OFF} description="خط الأساس: تي أوف لدي" />
              <MathFormula latex={EQ_I} description="معامل التداخل آي" />
              <MathFormula latex={EQ_ON} description="معدل النقل عند التشغيل: تي أون" />
            </div>
            <p className="mt-2 text-xs sm:text-[13px]">
              d: المسافة راوتر ← لابتوب (m) · r: الميكروويف ← اللابتوب (m) · s: الميكروويف ← الراوتر (m) · p: أقصر
              مسافة من الميكروويف إلى قطعة المسار المستقيمة بين الراوتر واللابتوب (m) · I: معامل تداخل توضيحي بين 0 و1 ·{' '}
              T_off و T_on: معدل النقل بوحدة Mbit/s.
            </p>
            <p className="mt-2 rounded-lg border border-gold/40 bg-gold/10 px-3 py-2 text-xs font-medium text-foreground sm:text-[13px]">
              جميع المعاملات (72، 0.18، 0.85، 0.35، 0.98، 1.6، 0.9) افتراضات تعليمية توضيحية وليست ثوابت تجريبية،
              ولا يمثل النموذج قانونًا فيزيائيًا عامًا.
            </p>
            <p className="mt-4">
              أُضيف نموذج منفصل ومستقل لتقدير قوة إشارة الواي فاي بوحدة dBm، لا يعتمد على معدل النقل Mbit/s ولا يستخرج
              قيمه منه:
            </p>
            <div className="mt-2 rounded-xl border border-border bg-muted/40 p-3">
              <MathFormula latex={EQ_RSSI} description="تقدير قوة الإشارة" />
            </div>
            <p className="mt-2 text-xs sm:text-[13px]">
              القيم الافتراضية التعليمية: RSSI_ref = {SIGNAL_MODEL.referenceDbm} dBm عند d_ref ={' '}
              {SIGNAL_MODEL.referenceDistance} m، وأس فقد المسار n = {SIGNAL_MODEL.pathLossExponent}، وخسارة تداخل
              قصوى {SIGNAL_MODEL.interferenceLossDb} dB × I عندما يكون الميكروويف ON. تُضاف إلى التقدير قراءة تذبذب
              انتشار توضيحية محدودة (±{SIGNAL_MODEL.fadingMaxDb} dB) عند العرض الحي. هذه القيم تقديرية من النموذج
              التعليمي وليست قراءة فعلية من كرت الشبكة ولا معايرة لمجال كهرومغناطيسي.
            </p>

            <ReportHeading number={8}>افتراضات المحاكاة</ReportHeading>
            <ul className="list-disc space-y-1.5 pr-5 marker:text-gold-strong">
              {ASSUMPTIONS.slice(0, 4).map((item) => (
                <li key={item}>{item}</li>
              ))}
              <li>تُطبَّق أقرب نقطة على القطعة المستقيمة نفسها؛ لا يُستخدم المستقيم اللامتناهي.</li>
              <li>الضجيج العشوائي (±6%) في واجهة iperf3 التوضيحية شكلي، ولا يمثل قياسًا حقيقيًا.</li>
            </ul>

            <ReportHeading number={9}>المنهجية المقترحة للتجربة الحقيقية</ReportHeading>
            <ol className="list-decimal space-y-1.5 pr-5 marker:font-semibold marker:text-gold-strong">
              {methodologySteps.map((step) => (
                <li key={step.order}>
                  <span className="font-semibold text-foreground">{step.title}: </span>
                  {step.body}
                </li>
              ))}
            </ol>
            <p className="mt-2 rounded-lg border border-destructive/30 bg-destructive/[0.05] px-3 py-2 text-xs text-foreground sm:text-[13px]">
              <span className="font-semibold">السلامة: </span>
              {SAFETY_RULES.slice(0, 3).join(' ')}
            </p>
            <p className="mt-2 text-xs">
              المنهجية أعلاه مقترحة لتجربة حقيقية منفصلة عن المحاكاة المعروضة في الموقع؛ لا تتضمن أي تعديل على الفرن.
            </p>

            <ReportHeading number={10}>نتائج المحاكاة التوضيحية</ReportHeading>
            <div className="print-break-avoid mt-3">
              <StaticCurveSvg position="beside-router" distance={4} />
            </div>
            <div className="mt-4 overflow-x-auto print-break-avoid">
              <table className="w-full min-w-[480px] border-collapse text-xs sm:text-sm">
                <caption className="mb-2 text-right text-[11px] font-medium text-muted-foreground sm:text-xs">
                  جدول 1: قيم محاكاة توضيحية عند موضع الميكروويف «{POSITION_LABEL['beside-router']}» — قيم dBm تقديرية
                  من النموذج التعليمي وليست قراءات فعلية — {SIMULATION_LABEL}
                </caption>
                <thead>
                  <tr className="bg-muted/60 text-[11px] text-muted-foreground sm:text-xs">
                    <th scope="col" className="px-3 py-2 text-right font-medium">d (m)</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">OFF (Mbit/s)</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">ON (Mbit/s)</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">معامل I</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">الانخفاض (%)</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">
                      قوة الإشارة التقديرية عند ON (dBm)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SIM_ROWS.map((row) => (
                    <tr key={row.distance} className="border-t border-border">
                      <td className="mono-num px-3 py-1.5 font-medium text-foreground">{row.distance.toFixed(1)}</td>
                      <td className="mono-num px-3 py-1.5">{formatNumber(row.off, 2)}</td>
                      <td className="mono-num px-3 py-1.5">{formatNumber(row.on, 2)}</td>
                      <td className="mono-num px-3 py-1.5">{formatNumber(row.interference, 3)}</td>
                      <td className="mono-num px-3 py-1.5">{formatNumber(row.reduction, 1)}%</td>
                      <td className="mono-num px-3 py-1.5">{formatNumber(row.signal, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ReportHeading number={11}>تحليل النتائج</ReportHeading>
            <p>
              عند أقصر مسافة في الجدول ({formatNumber(SIM_ROWS[0].distance, 1)} m) بلغ معدل النقل المحاكى{' '}
              {formatNumber(SIM_ROWS[0].off, 2)} Mbit/s مع إيقاف الميكروويف و{formatNumber(SIM_ROWS[0].on, 2)} Mbit/s
              مع تشغيله (انخفاض {formatNumber(SIM_ROWS[0].reduction, 1)}%). وعند أطول مسافة (
              {formatNumber(SIM_ROWS[SIM_ROWS.length - 1].distance, 1)} m) انخفض خط الأساس إلى{' '}
              {formatNumber(SIM_ROWS[SIM_ROWS.length - 1].off, 2)} Mbit/s، أي أن أثر المسافة وحده خفّض معدل النقل
              بنحو{' '}
              {formatNumber(
                ((SIM_ROWS[0].off - SIM_ROWS[SIM_ROWS.length - 1].off) / SIM_ROWS[0].off) * 100,
                1,
              )}
              % عبر المدى المدروس، بينما بقي أثر التشغيل عند الموضع المدروس انخفاضًا إضافيًا قدره{' '}
              {formatNumber(SIM_ROWS[SIM_ROWS.length - 1].reduction, 1)}% عند أطول مسافة. وتتناقص قوة الإشارة
              التقديرية عند ON من {formatNumber(SIM_ROWS[0].signal, 1)} dBm إلى{' '}
              {formatNumber(SIM_ROWS[SIM_ROWS.length - 1].signal, 1)} dBm مع زيادة المسافة، بما يتسق مع فقد المسار
              في النموذج التعليمي. هذه قراءة داخل النموذج فقط — {SIMULATION_LABEL}
            </p>

            <ReportHeading number={12}>الأدلة العلمية المنشورة</ReportHeading>
            <div className="mt-2 space-y-2">
              {publishedStudies.map((study) => (
                <div key={study.id} className="rounded-lg border border-border bg-muted/30 p-3 print-break-avoid">
                  <p className="text-sm font-semibold text-foreground">
                    {study.title} — {study.authors} ({study.venue})
                  </p>
                  <p className="mt-1 text-xs sm:text-[13px]">
                    {study.findings.map((finding) => `${finding.label}: ${finding.value}`).join(' · ')}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    وحدة القياس: {study.metric} · تنبيه: {study.caution}
                  </p>
                </div>
              ))}
            </div>

            <ReportHeading number={13}>القيود ومصادر الخطأ</ReportHeading>
            <ul className="list-disc space-y-1.5 pr-5 marker:text-gold-strong">
              {LIMITATIONS.slice(0, 5).map((item) => (
                <li key={item.title}>
                  <span className="font-semibold text-foreground">{item.title}: </span>
                  {item.body}
                </li>
              ))}
              <li>في تجربة حقيقية تُضاف مصادر خطأ بيئية: شبكات الجيران، أجسام الغرفة، توقيت التشغيل، ودقة إعادة الوضع.</li>
            </ul>

            <ReportHeading number={14}>الخاتمة</ReportHeading>
            <p>
              تُظهر المحاكاة أن زيادة المسافة تخفض معدل النقل في شبكة 2.4 GHz، وأن تشغيل فرن الميكروويف قرب مسار الإشارة
              قد يخفضه أكثر، خصوصًا عندما يكون الفرن قريبًا من اللابتوب أو بين الجهازين. هذه الاتجاهات متسقة مع الأدلة
              المنشورة، لكنها تبقى فرضية قابلة للاختبار تحتاج إلى قياسات ميدانية متكررة باستخدام أداة مثل iperf3 وبظروف
              مضبوطة، مع الالتزام التام بقواعد السلامة وعدم العبث بتدريع الفرن.
            </p>

            <ReportHeading number={15}>المراجع</ReportHeading>
            <ol className="space-y-2 text-xs sm:text-[13px]">
              {references.map((reference, index) => (
                <li key={reference.id} className="flex gap-2">
                  <span className="mono-num font-semibold text-gold-strong">[{index + 1}]</span>
                  <span className="min-w-0">
                    <span className="font-medium text-foreground">{reference.title}</span> — {reference.authors},{' '}
                    {reference.details}.
                    <span dir="ltr" className="mono-num mt-0.5 block break-all text-left text-electric">
                      {reference.url}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <footer className="mt-8 flex flex-col items-center gap-1 border-t border-border pt-5 text-center">
            <span className="font-serif text-lg font-bold text-gold-strong">عبدالرحمن هشام</span>
            <span dir="ltr" className="font-sans text-[11px] font-medium tracking-[0.16em] text-muted-foreground">
              Abd Al-Rahman Hisham
            </span>
            <span className="text-[11px] text-muted-foreground">
              مشروع بحث الفيزياء — الصف الثاني الثانوي، البكالوريا المصرية
            </span>
            <span dir="ltr" className="font-sans text-[11px] font-bold tracking-[0.28em] text-electric">
              MICROWAVE LAB
            </span>
            <span className="text-[11px] font-medium text-gold-strong">{SIMULATION_LABEL}</span>
          </footer>
        </article>
      </div>
    </section>
  )
}
