import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { ReferencesSection } from '@/components/sections/ReferencesSection'
import { GlossarySection } from '@/components/sections/GlossarySection'
import { HistorySection } from '@/components/sections/HistorySection'

export const metadata: Metadata = { title: 'المصادر والمراجع' }

export default function Page() {
  return (
    <Shell>
      <div className="pt-16">
        <ReferencesSection />
        <GlossarySection />
        <HistorySection />
      </div>
    </Shell>
  )
}
