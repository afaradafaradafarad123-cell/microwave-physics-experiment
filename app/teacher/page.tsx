import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { TeacherModeSection } from '@/components/sections/TeacherModeSection'
import { ReportSection } from '@/components/sections/ReportSection'
import { AssistantSection } from '@/components/sections/AssistantSection'

export const metadata: Metadata = { title: 'للمعلم والتقرير' }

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
