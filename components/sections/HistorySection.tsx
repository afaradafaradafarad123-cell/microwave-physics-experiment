import { SectionHeading } from './SectionHeading'
import { HistoryPanel } from '@/components/laboratory/HistoryPanel'

export function HistorySection() {
  return (
    <section id="history" className="no-print wrap pb-14 pt-0 sm:pb-20">
      <SectionHeading
        eyebrow="سجل التجارب"
        title="احفظ، قارن، وأعد التشغيل"
        lead="كل سيناريو تحفظه يبقى على جهازك أنت فقط (تخزين محلي في المتصفح). يمكنك تصديره إلى CSV أو مقارنة اثنين منهما أو إعادة تشغيله في المختبر."
      />
      <div className="mt-6">
        <HistoryPanel />
      </div>
    </section>
  )
}
