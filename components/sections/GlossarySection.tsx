'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { glossaryTerms, type GlossaryTerm } from '@/data/glossary'
import { cn } from '@/lib/utils'

const CATEGORIES: ('الكل' | GlossaryTerm['category'])[] = ['الكل', 'موجات', 'شبكات', 'قياس', 'أمان']

/** Arabic-aware normalisation: strips diacritics and unifies alef/ya/ta-marbuta. */
function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim()
}

export function GlossarySection() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('الكل')

  const filtered = useMemo(() => {
    const needle = normalizeArabic(query)
    return glossaryTerms.filter((item) => {
      if (category !== 'الكل' && item.category !== category) return false
      if (!needle) return true
      const haystack = normalizeArabic(`${item.term} ${item.arabic} ${item.definition}`)
      return haystack.includes(needle)
    })
  }, [query, category])

  return (
    <section id="glossary" className="no-print wrap py-14 sm:py-20">
      <SectionHeading
        eyebrow="المسرد العلمي"
        title="مصطلحات البحث بلغة مبسّطة"
        lead="ابحث عن أي مصطلح بالعربية أو الإنجليزية. الشرح قصير وموجّه لطالب المرحلة الثانوية."
      />

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="glossary-search" className="sr-only">
            ابحث في المسرد العلمي
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث: تداخل، Mbit/s، iperf3..."
            className="field-input pe-10 ps-10"
            aria-describedby="glossary-count"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="absolute top-1/2 left-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="تصفية حسب الفئة">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                'min-h-10 rounded-xl border px-3.5 text-sm font-medium transition-colors',
                category === item
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background/40 text-muted-foreground hover:text-foreground',
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <p id="glossary-count" className="mt-3 text-xs text-muted-foreground" aria-live="polite">
        {filtered.length} من {glossaryTerms.length} مصطلحًا
      </p>

      {filtered.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-10 text-center">
          <Search className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">لا توجد مصطلحات مطابقة</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            جرّب كلمة أقصر أو تحقق من الإملاء، أو أعد التصفية إلى «الكل».
          </p>
        </div>
      ) : (
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.term} className="panel flex flex-col p-4 sm:p-5">
              <dt className="flex items-start justify-between gap-2">
                <div>
                  <span className="block text-base font-semibold text-foreground">{item.arabic}</span>
                  <span dir="ltr" className="mono-num mt-0.5 block text-[11px] font-medium text-gold-strong">
                    {item.term}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {item.category}
                </span>
              </dt>
              <dd className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
