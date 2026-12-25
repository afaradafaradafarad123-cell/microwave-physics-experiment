import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { ReferencesSection } from '@/components/sections/ReferencesSection'
import { GlossarySection } from '@/components/sections/GlossarySection'
import { HistorySection } from '@/components/sections/HistorySection'

export const metadata: Metadata = {
  title: 'المصادر والمراجع — بحث الميكروويف والواي فاي',
  description: 'مصادر ومراجع بحث عبد الرحمن هشام (Abd Al-Rahman Hisham) عن تداخل الميكروويف مع الواي فاي: جامعة واترلو، جامعة تكساس في أوستن، توثيق iperf3، وإدارة الغذاء والدواء FDA، بروابط مباشرة عاملة. Sources and references with working links.',
  alternates: { canonical: '/sources' },
  openGraph: { title: 'المصادر والمراجع — بحث الميكروويف والواي فاي | عبد الرحمن هشام', description: 'مصادر ومراجع بحث عبد الرحمن هشام (Abd Al-Rahman Hisham) عن تداخل الميكروويف مع الواي فاي: جامعة واترلو، جامعة تكساس في أوستن، توثيق iperf3، وإدارة الغذاء والدواء FDA، بروابط مباشرة عاملة. Sources and references with working links.', url: '/sources', images: ['/og-image.jpg'] },
  twitter: { card: 'summary_large_image', title: 'المصادر والمراجع — بحث الميكروويف والواي فاي | Abd Al-Rahman Hisham', description: 'مصادر ومراجع بحث عبد الرحمن هشام (Abd Al-Rahman Hisham) عن تداخل الميكروويف مع الواي فاي: جامعة واترلو، جامعة تكساس في أوستن، توثيق iperf3، وإدارة الغذاء والدواء FDA، بروابط مباشرة عاملة. Sources and references with working links.', images: ['/og-image.jpg'] },
}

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
