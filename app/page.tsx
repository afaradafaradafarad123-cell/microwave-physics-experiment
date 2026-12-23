import { ExperimentProvider } from '@/components/providers/ExperimentProvider'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { Header } from '@/components/site/Header'
import { Hero } from '@/components/site/Hero'
import { Footer } from '@/components/site/Footer'
import { ResearchSection } from '@/components/sections/ResearchSection'
import { ScienceSection } from '@/components/sections/ScienceSection'
import { LabSection } from '@/components/laboratory/LabSection'
import { ChartsSection } from '@/components/charts/ChartsSection'
import { ComparisonSection } from '@/components/sections/ComparisonSection'
import { MapSection } from '@/components/sections/MapSection'
import { AssistantSection } from '@/components/sections/AssistantSection'
import { EvidenceSection } from '@/components/sections/EvidenceSection'
import { ModelSection } from '@/components/sections/ModelSection'
import { InterpretationSection } from '@/components/sections/InterpretationSection'
import { MethodologySection } from '@/components/sections/MethodologySection'
import { HypothesisSection } from '@/components/sections/HypothesisSection'
import { LimitationsSection } from '@/components/sections/LimitationsSection'
import { GlossarySection } from '@/components/sections/GlossarySection'
import { HistorySection } from '@/components/sections/HistorySection'
import { TeacherModeSection } from '@/components/sections/TeacherModeSection'
import { ReportSection } from '@/components/sections/ReportSection'
import { ReferencesSection } from '@/components/sections/ReferencesSection'
import { ResultsScreen } from '@/components/laboratory/ResultsScreen'
import { ScrollFX } from '@/components/motion/ScrollFX'
import { CinematicIntro } from '@/components/site/CinematicIntro'

export default function Page() {
  return (
    <ThemeProvider>
      <ExperimentProvider>
        <a
          href="#main"
          className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[60] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          تخطَّ إلى المحتوى الرئيسي
        </a>
        <CinematicIntro />
        <Header />
        <main id="main">
          <Hero />
          <ResearchSection />
          <ScienceSection />
          <LabSection />
          <ChartsSection />
          <ComparisonSection />
          <MapSection />
          <AssistantSection />
          <EvidenceSection />
          <ModelSection />
          <InterpretationSection />
          <MethodologySection />
          <HypothesisSection />
          <LimitationsSection />
          <GlossarySection />
          <HistorySection />
          <TeacherModeSection />
          <ReportSection />
          <ReferencesSection />
        </main>
        <Footer />
        <ScrollFX />
        <ResultsScreen />
      </ExperimentProvider>
    </ThemeProvider>
  )
}
