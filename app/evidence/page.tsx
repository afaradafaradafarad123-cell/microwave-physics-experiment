import type { Metadata } from 'next'
import { Shell } from '@/components/site/Shell'
import { EvidenceSection } from '@/components/sections/EvidenceSection'
import { ComparisonSection } from '@/components/sections/ComparisonSection'
import { MapSection } from '@/components/sections/MapSection'

export const metadata: Metadata = {
  title: 'القياسات المنشورة والأدلة — تداخل الميكروويف مع الواي فاي',
  description: 'قياسات منشورة موثقة جمعها عبد الرحمن هشام (Abd Al-Rahman Hisham) عن تأثير فرن الميكروويف على شبكات الواي فاي 2.4 جيجاهرتز: دراسات Mahanti وWi-Fi Planet وManohar بشروطها وأرقامها الدقيقة دون اختراع. Published measurements and evidence.',
  alternates: { canonical: '/evidence' },
  openGraph: { title: 'القياسات المنشورة والأدلة — تداخل الميكروويف مع الواي فاي | عبد الرحمن هشام', description: 'قياسات منشورة موثقة جمعها عبد الرحمن هشام (Abd Al-Rahman Hisham) عن تأثير فرن الميكروويف على شبكات الواي فاي 2.4 جيجاهرتز: دراسات Mahanti وWi-Fi Planet وManohar بشروطها وأرقامها الدقيقة دون اختراع. Published measurements and evidence.', url: '/evidence', images: ['/og-image.jpg'] },
  twitter: { card: 'summary_large_image', title: 'القياسات المنشورة والأدلة — تداخل الميكروويف مع الواي فاي | Abd Al-Rahman Hisham', description: 'قياسات منشورة موثقة جمعها عبد الرحمن هشام (Abd Al-Rahman Hisham) عن تأثير فرن الميكروويف على شبكات الواي فاي 2.4 جيجاهرتز: دراسات Mahanti وWi-Fi Planet وManohar بشروطها وأرقامها الدقيقة دون اختراع. Published measurements and evidence.', images: ['/og-image.jpg'] },
}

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
