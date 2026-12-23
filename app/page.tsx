import { Shell } from '@/components/site/Shell'
import { Hero } from '@/components/site/Hero'
import { LabSection } from '@/components/laboratory/LabSection'
import { ChartsSection } from '@/components/charts/ChartsSection'

export default function Page() {
  return (
    <Shell>
      <Hero />
      <LabSection />
      <ChartsSection />
    </Shell>
  )
}
