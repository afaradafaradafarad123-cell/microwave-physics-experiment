import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { MethodologySection } from '@/components/sections/MethodologySection'
import { ModelSection } from '@/components/sections/ModelSection'
import { InterpretationSection } from '@/components/sections/InterpretationSection'
import { LimitationsSection } from '@/components/sections/LimitationsSection'

export const metadata: Metadata = { title: 'المنهجية والنموذج' }

export default function Page() {
  return (
    <Shell>
      <div className="pt-16">
        <MethodologySection />
        <ModelSection />
        <InterpretationSection />
        <LimitationsSection />
      </div>
    </Shell>
  )
}
