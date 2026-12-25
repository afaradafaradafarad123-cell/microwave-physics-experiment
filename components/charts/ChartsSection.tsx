'use client'

import { SectionHeading } from '@/components/sections/SectionHeading'
import { ThroughputChart } from './ThroughputChart'
import { SignalChart } from './SignalChart'
import { ComparisonChart } from './ComparisonChart'
import { PositionChart } from './PositionChart'
import { HistoryChart } from './HistoryChart'

export function ChartsSection() {
  return (
    <section id="charts" className="no-print border-y border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="الرسوم البيانية"
          title="تصوّر نتائج المحاكاة"
          lead="خمسة رسوم تفاعلية تتغيّر فورًا مع إعداداتك: معدل النقل مقابل المسافة، وقوة الإشارة التقديرية (dBm) مقابل المسافة، والمقارنة ON/OFF عند المسافة المحددة، وأثر موضع الميكروويف، وسجل سيناريوهاتك المحفوظة. القيم كلها من المحاكاة التوضيحية — ليست قياسات حقيقية."
        />
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <ThroughputChart />
          <SignalChart />
          <ComparisonChart />
          <PositionChart />
          <HistoryChart />
        </div>
      </div>
    </section>
  )
}
