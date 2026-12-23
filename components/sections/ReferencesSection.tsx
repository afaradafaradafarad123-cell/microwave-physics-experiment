import { ExternalLink, Link2 } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { references } from '@/data/studies'

const KIND_LABEL = {
  study: 'دراسة منشورة',
  safety: 'مرجع سلامة',
  tool: 'توثيق أداة',
  reference: 'مرجع',
} as const

export function ReferencesSection() {
  return (
    <section id="references" className="no-print border-t border-border bg-muted/30 py-14 sm:py-20">
      <div className="wrap">
        <SectionHeading
          eyebrow="المراجع"
          title="المصادر المستخدمة"
          lead="جميع الروابط قابلة للنقر وتفتح المصدر الأصلي في تبويب جديد. نُقلت الأرقام المنشورة كما وردت دون تعديل أو اختراع."
        />

        <ol className="mt-8 grid gap-3 md:grid-cols-2 [&>*]:min-w-0">
          {references.map((reference, index) => (
            <li key={reference.id} className="panel flex min-w-0 flex-col p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="mono-num inline-flex items-center gap-1.5 text-xs font-semibold text-gold-strong">
                  <Link2 className="size-3.5" aria-hidden="true" />
                  [{index + 1}]
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {KIND_LABEL[reference.kind]}
                </span>
              </div>
              <h3 className="mt-2 text-sm leading-snug font-semibold break-words text-foreground sm:text-[15px]">
                <a
                  href={reference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="inline text-left underline decoration-border underline-offset-4 transition-colors hover:text-electric hover:decoration-electric"
                >
                  {reference.title}{' '}
                  <ExternalLink className="inline size-3.5 shrink-0 align-[-2px]" aria-hidden="true" />
                </a>
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {reference.authors} · {reference.details}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{reference.note}</p>
              <p dir="ltr" className="mono-num mt-2 truncate text-[10.5px] text-electric" title={reference.url}>
                {reference.url}
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-6 rounded-xl border border-border bg-background/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">سلامة المصادر:</span> تم الحفاظ على كل قيمة منشورة كما ظهرت في
          مصدرها، ولم تُخترع أي قياسات ناقصة، ولم تُحوَّل packets per second إلى Mbit/s. الدراسة B لا يظهر تاريخ نشرها في
          المقتطف المتاح، لذا لم يُختلق تاريخ. أي رابط لا يمكن الوصول إليه من جهتك يظل موثّقًا بعنوانه ومؤلفيه أعلاه.
        </p>
      </div>
    </section>
  )
}
