import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { MethodologySection } from '@/components/sections/MethodologySection'
import { ModelSection } from '@/components/sections/ModelSection'
import { InterpretationSection } from '@/components/sections/InterpretationSection'
import { LimitationsSection } from '@/components/sections/LimitationsSection'

export const metadata: Metadata = {
  title: 'المنهجية والنموذج — قياس معدل تدفق البيانات بـ iperf3',
  description: 'منهجية عبد الرحمن هشام (Abd Al-Rahman Hisham) لقياس معدل تدفق البيانات بأداة iperf3 على الشبكة المحلية عند مسافات مختلفة مع إيقاف وتشغيل الميكروويف، ونموذج المحاكاة التوضيحية وحدودها. Methodology, iperf3 measurement and model limits.',
  alternates: { canonical: '/method' },
  openGraph: { title: 'المنهجية والنموذج — قياس معدل تدفق البيانات بـ iperf3 | عبد الرحمن هشام', description: 'منهجية عبد الرحمن هشام (Abd Al-Rahman Hisham) لقياس معدل تدفق البيانات بأداة iperf3 على الشبكة المحلية عند مسافات مختلفة مع إيقاف وتشغيل الميكروويف، ونموذج المحاكاة التوضيحية وحدودها. Methodology, iperf3 measurement and model limits.', url: '/method', images: ['/og-image.jpg'] },
  twitter: { card: 'summary_large_image', title: 'المنهجية والنموذج — قياس معدل تدفق البيانات بـ iperf3 | Abd Al-Rahman Hisham', description: 'منهجية عبد الرحمن هشام (Abd Al-Rahman Hisham) لقياس معدل تدفق البيانات بأداة iperf3 على الشبكة المحلية عند مسافات مختلفة مع إيقاف وتشغيل الميكروويف، ونموذج المحاكاة التوضيحية وحدودها. Methodology, iperf3 measurement and model limits.', images: ['/og-image.jpg'] },
}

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
