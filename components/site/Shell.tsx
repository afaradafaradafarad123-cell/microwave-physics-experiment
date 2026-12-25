import type { ReactNode } from 'react'
import { ExperimentProvider } from '@/components/providers/ExperimentProvider'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { Sidebar } from '@/components/site/Sidebar'
import { CinematicIntro } from '@/components/site/CinematicIntro'
import { ResultsScreen } from '@/components/laboratory/ResultsScreen'
import { ScrollFX } from '@/components/motion/ScrollFX'

export function Shell({ children }: { children: ReactNode }) {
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
        <Sidebar />
        <div className="min-w-0 lg:pr-64">
          {/* tabIndex -1 lets the skip link move keyboard focus here. */}
          <main id="main" tabIndex={-1} className="min-w-0 focus:outline-none">
            {children}
          </main>
          <Footer />
        </div>
        <ScrollFX />
        <ResultsScreen />
      </ExperimentProvider>
    </ThemeProvider>
  )
}
