import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { TeacherModeSection } from '@/components/sections/TeacherModeSection'
import { ReportSection } from '@/components/sections/ReportSection'
import { AssistantSection } from '@/components/sections/AssistantSection'

export const metadata: Metadata = {
  title: 'للمعلم والتقرير — مختبر الميكروويف والواي فاي',
  description: 'وضع المعلم والتقرير القابل للطباعة لمشروع عبد الرحمن هشام (Abd Al-Rahman Hisham): عرض بحث تأثير الميكروويف والمسافة على معدل تدفق بيانات الواي فاي 2.4 جيجاهرتز. Teacher mode and printable report.',
  alternates: { canonical: '/teacher' },
  openGraph: { title: 'للمعلم والتقرير — مختبر الميكروويف والواي فاي | عبد الرحمن هشام', description: 'وضع المعلم والتقرير القابل للطباعة لمشروع عبد الرحمن هشام (Abd Al-Rahman Hisham): عرض بحث تأثير الميكروويف والمسافة على معدل تدفق بيانات الواي فاي 2.4 جيجاهرتز. Teacher mode and printable report.', url: '/teacher', images: ['/og-image.jpg'] },
  twitter: { card: 'summary_large_image', title: 'للمعلم والتقرير — مختبر الميكروويف والواي فاي | Abd Al-Rahman Hisham', description: 'وضع المعلم والتقرير القابل للطباعة لمشروع عبد الرحمن هشام (Abd Al-Rahman Hisham): عرض بحث تأثير الميكروويف والمسافة على معدل تدفق بيانات الواي فاي 2.4 جيجاهرتز. Teacher mode and printable report.', images: ['/og-image.jpg'] },
}

export default function Page() {
  return (
    <Shell>
      <div className="pt-16">
        <TeacherModeSection />
        <ReportSection />
        <AssistantSection />
      </div>
    </Shell>
  )
}
