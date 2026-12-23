import { SectionHeading } from './SectionHeading'
import { ComparisonLab } from '@/components/laboratory/ComparisonLab'

export function ComparisonSection() {
  return (
    <section id="compare" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="مختبر المقارنة"
        title="مقارنة سيناريوهين A / B"
        lead="اضبط سيناريوهين مستقلين ثم قارن مخرجاتهما المحفوظة: معدل النقل، قوة الإشارة التقديرية، نسبة التغير، فرق الإشارة، معامل التداخل، المدة، المسافة، وحالة الميكروويف وموضعه."
      />
      <div className="mt-6">
        <ComparisonLab />
      </div>
    </section>
  )
}
