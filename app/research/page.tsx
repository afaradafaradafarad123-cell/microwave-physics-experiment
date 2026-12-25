import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { ResearchSection } from '@/components/sections/ResearchSection'
import { ScienceSection } from '@/components/sections/ScienceSection'
import { HypothesisSection } from '@/components/sections/HypothesisSection'

export const metadata: Metadata = {
  title: 'سؤال البحث والأساس العلمي — تأثير الميكروويف على الواي فاي',
  description: 'سؤال بحث عبد الرحمن هشام (Abd Al-Rahman Hisham): كيف تؤثر المسافة بين الراوتر والكمبيوتر المحمول على معدل تدفق البيانات في شبكة 2.4 جيجاهرتز أثناء إيقاف وتشغيل فرن الميكروويف؟ الأساس العلمي والفرضية والمتغيرات. Research question, scientific background and hypothesis.',
  alternates: { canonical: '/research' },
  openGraph: { title: 'سؤال البحث والأساس العلمي — تأثير الميكروويف على الواي فاي | عبد الرحمن هشام', description: 'سؤال بحث عبد الرحمن هشام (Abd Al-Rahman Hisham): كيف تؤثر المسافة بين الراوتر والكمبيوتر المحمول على معدل تدفق البيانات في شبكة 2.4 جيجاهرتز أثناء إيقاف وتشغيل فرن الميكروويف؟ الأساس العلمي والفرضية والمتغيرات. Research question, scientific background and hypothesis.', url: '/research', images: ['/og-image.jpg'] },
  twitter: { card: 'summary_large_image', title: 'سؤال البحث والأساس العلمي — تأثير الميكروويف على الواي فاي | Abd Al-Rahman Hisham', description: 'سؤال بحث عبد الرحمن هشام (Abd Al-Rahman Hisham): كيف تؤثر المسافة بين الراوتر والكمبيوتر المحمول على معدل تدفق البيانات في شبكة 2.4 جيجاهرتز أثناء إيقاف وتشغيل فرن الميكروويف؟ الأساس العلمي والفرضية والمتغيرات. Research question, scientific background and hypothesis.', images: ['/og-image.jpg'] },
}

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
