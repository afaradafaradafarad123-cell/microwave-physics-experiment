import { SectionHeading } from './SectionHeading'
import { LabMap2D } from '@/components/laboratory/LabMap2D'

export function MapSection() {
  return (
    <section id="map" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="الخريطة التفاعلية"
          title="خريطة المختبر ثنائية الأبعاد وخريطة التداخل"
          lead="خريطة علوية تُظهر الراوتر واللابتوب والميكروويف ومسار الاتصال والمسافات، مع طبقة حرارية تمثل شدة التداخل من النموذج التعليمي نفسه المستخدم في المحاكاة. اسحب الأجهزة ولاحظ تحديث الخريطة والمشهد ثلاثي الأبعاد وكل القيم فورًا."
        />
        <div className="mt-6 panel p-3 sm:p-4">
          <LabMap2D />
        </div>
      </div>
    </section>
  )
}
