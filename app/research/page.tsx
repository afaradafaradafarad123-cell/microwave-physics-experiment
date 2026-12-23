import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { ResearchSection } from '@/components/sections/ResearchSection'
import { ScienceSection } from '@/components/sections/ScienceSection'
import { HypothesisSection } from '@/components/sections/HypothesisSection'

export const metadata: Metadata = { title: 'سؤال البحث والأساس العلمي' }

export default function Page() {
  return (
    <Shell>
      <div className="pt-16">
        <ResearchSection />
        <ScienceSection />
        <HypothesisSection />
      </div>
    </Shell>
  )
}
