import { ExternalLink } from 'lucide-react'
import { BRAND_CREATOR, BRAND_NAME, BRAND_SUBTITLE, MICROWAVE_LAB_LOGO } from '@/lib/logo'
import { SIMULATION_LABEL } from '@/lib/simulation'

const FOOTER_LINKS = [
  { href: '#research', label: 'سؤال البحث' },
  { href: '#lab', label: 'المختبر التفاعلي' },
  { href: '#charts', label: 'الرسوم البيانية' },
  { href: '#compare', label: 'مقارنة A / B' },
  { href: '#map', label: 'الخريطة التفاعلية' },
  { href: '#assistant', label: 'المساعد العلمي' },
  { href: '#evidence', label: 'الأدلة المنشورة' },
  { href: '#model', label: 'النموذج الرياضي' },
  { href: '#history', label: 'سجل التجارب' },
  { href: '#teacher', label: 'وضع المعلم' },
  { href: '#report', label: 'التقرير البحثي' },
]

const FOOTER_SOURCES = [
  {
    href: 'https://cs.uwaterloo.ca/~brecht/courses/856/readings/interference/Interference-Aniket-Networking2010.pdf',
    label: 'Mahanti et al. — Networking 2010',
  },
  { href: 'https://wi-fiplanet.com/dueling-with-microwave-ovens/', label: 'Wi-Fi Planet — Dueling with Microwave Ovens' },
  { href: 'http://csef.usc.edu/History/2010/Projects/J2217.pdf', label: 'Manohar — California State Science Fair 2010' },
  {
    href: 'https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens',
    label: 'FDA — Microwave Ovens',
  },
  { href: 'https://software.es.net/iperf/invoking.html', label: 'ESnet — iperf3 documentation' },
]

export function Footer() {
  return (
    <footer className="no-print border-t border-gold/30 bg-footer text-footer-foreground">
      <div className="wrap py-12 sm:py-14">
        <div className="grid gap-9 md:grid-cols-[1.35fr_0.9fr_1.1fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MICROWAVE_LAB_LOGO}
              alt={`${BRAND_NAME} — ${BRAND_SUBTITLE} — ${BRAND_CREATOR}`}
              width={1600}
              height={533}
              className="mb-4 aspect-[1600/533] w-full max-w-sm rounded-2xl shadow-[0_0_36px_rgba(14,116,233,.35)]"
              loading="lazy"
            />
            <p dir="ltr" className="text-left text-[11px] font-bold tracking-[0.24em] text-cyan-300 uppercase">
              {BRAND_NAME}
            </p>
            <p dir="ltr" className="mt-1 text-left text-[11px] tracking-wide text-footer-muted">
              {BRAND_SUBTITLE}
            </p>
            <p className="eyebrow mt-3 !text-gold">مشروع بحث الفيزياء</p>
            <p className="mt-2 font-serif text-2xl font-bold text-gold sm:text-3xl">عبدالرحمن هشام</p>
            <p dir="ltr" className="mt-0.5 text-left font-sans text-xs font-medium tracking-wide text-footer-muted">
              {BRAND_CREATOR}
            </p>
            <p className="mt-1 text-xs text-footer-muted">
              الصف الثاني الثانوي — البكالوريا المصرية · مادة الفيزياء
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-footer-muted">
              مختبر تفاعلي يستكشف العلاقة بين المسافة ومعدل نقل البيانات في شبكات Wi‑Fi بتردد 2.4 GHz، وأثر تداخل أفران
              الميكروويف — بأسلوب علمي صادق يفصل بوضوح بين المحاكاة التوضيحية والأدلة المنشورة.
            </p>
            <p className="mt-4 inline-flex rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-[11px] font-medium text-gold">
              {SIMULATION_LABEL}
            </p>
          </div>

          <nav aria-label="روابط أقسام الموقع">
            <h2 className="text-sm font-semibold text-footer-foreground">أقسام الموقع</h2>
            <ul className="mt-3 grid gap-1">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-9 items-center text-sm text-footer-muted underline-offset-4 transition-colors hover:text-gold hover:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold text-footer-foreground">مصادر رئيسية</h2>
            <ul className="mt-3 grid gap-1.5">
              {FOOTER_SOURCES.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-start gap-1.5 text-left text-xs leading-relaxed text-footer-muted underline-offset-4 transition-colors hover:text-gold hover:underline"
                  >
                    <ExternalLink className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-footer-muted sm:flex-row sm:items-center">
          <p>
            © 2026 عبدالرحمن هشام · <span dir="ltr">{BRAND_NAME}</span> — جميع الحقوق محفوظة.
          </p>
          <p>مشروع تعليمي · لا يجمع الموقع أي بيانات شخصية · التخزين المحلي يبقى على جهازك.</p>
        </div>
      </div>
    </footer>
  )
}
