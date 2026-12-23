import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { EvidenceSection } from '@/components/sections/EvidenceSection'
import { ComparisonSection } from '@/components/sections/ComparisonSection'
import { MapSection } from '@/components/sections/MapSection'

export const metadata: Metadata = { title: 'القياسات المنشورة والأدلة' }

export default function Page() {
  return (
    <Shell>
      <div className="pt-16">
        <EvidenceSection />
        <ComparisonSection />
        <MapSection />
      </div>
    </Shell>
  )
}
