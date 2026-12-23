import { SectionHeading } from './SectionHeading'
import { ProjectAssistant } from '@/components/laboratory/ProjectAssistant'

export function AssistantSection() {
  return (
    <section id="assistant" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="المساعد التعليمي"
        title="المساعد العلمي للمشروع"
        lead="مساعد تعليمي محلي يجيب بالعربية عن مفاهيم البحث والنموذج الرياضي والوحدات والمنهجية، بالاستناد إلى شروح علمية معدّة مسبقًا وقيم التجربة الحالية."
      />
      <div className="mt-6">
        <ProjectAssistant />
      </div>
    </section>
  )
}
