'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { ArrowLeft, FlaskConical, Play } from 'lucide-react'
import { SpectrumPanel } from './SpectrumPanel'

const CHIPS = ['التردد 2.4 GHz', 'المسافة 1 – 10 m', 'الوحدة Mbit/s', 'الميكروويف OFF · ON']

export function Hero() {
  const reduceMotion = useReducedMotion()

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.09, delayChildren: reduceMotion ? 0 : 0.05 } },
  }

  const item: Variants = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.55, ease: 'easeOut' },
    },
  }

  return (
    <section id="hero" className="no-print relative overflow-hidden pt-24 sm:pt-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="sci-grid absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
        <div className="absolute inset-x-0 top-0 h-[26rem] bg-gradient-to-b from-primary/[0.09] via-transparent to-transparent" />
      </div>

      <div className="wrap pb-14 pt-8 sm:pb-20 sm:pt-10">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12"
        >
          <div className="min-w-0">
            <motion.p
              variants={item}
              className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/40 bg-gold/[0.08] px-3.5 py-1.5 text-[11px] font-medium text-gold-strong sm:text-xs"
            >
              <FlaskConical className="size-3.5" aria-hidden="true" />
              مشروع بحث فيزياء · الصف الثاني الثانوي — البكالوريا المصرية
            </motion.p>

            <motion.p variants={item} className="mt-5 font-serif text-2xl font-bold text-gold-strong sm:text-3xl">
              عبدالرحمن هشام
            </motion.p>
            <motion.p
              variants={item}
              dir="ltr"
              className="mt-1 text-right font-sans text-[11px] font-medium tracking-[0.18em] text-muted-foreground sm:text-xs"
            >
              Abd Al-Rahman Hisham
            </motion.p>

            <motion.h1 variants={item} className="text-fluid-hero mt-2 font-serif font-bold text-foreground">
              استقصاء تداخل <span className="text-primary">الواي فاي</span> ومعدل نقل البيانات
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base"
            >
              كيف يتغيّر معدل نقل البيانات (Mbit/s) في شبكة 2.4 GHz عندما يبتعد اللابتوب عن الراوتر؟ وهل يتغيّر الأمر عند
              تشغيل فرن ميكروويف؟ صمّمنا مختبرًا ثلاثي الأبعاد يجيب من نموذج رياضي مكشوف، بشرط الصدق العلمي: النتائج
              محاكاة توضيحية وليست قياسات حقيقية.
            </motion.p>

            <motion.div variants={item} className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a
                href="#lab"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:text-base"
              >
                <Play className="size-4" aria-hidden="true" />
                ابدأ التجربة
              </a>
              <a
                href="#research"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background/60 px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:text-base"
              >
                استكشف البحث
                <ArrowLeft className="size-4" aria-hidden="true" />
              </a>
            </motion.div>

            <motion.ul
              variants={item}
              className="mt-7 flex flex-wrap gap-2 text-[11px] text-muted-foreground"
              aria-label="ملخص إعدادات البحث"
            >
              {CHIPS.map((chip) => (
                <li key={chip} className="rounded-full border border-border bg-background/60 px-3 py-1">
                  {chip}
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.div variants={item} className="min-w-0">
            <SpectrumPanel />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
