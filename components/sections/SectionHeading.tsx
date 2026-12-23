import { cn } from '@/lib/utils'
import { ScrollText } from '@/components/motion/ScrollText'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  lead?: string
  className?: string
  highlights?: string[]
}

export function SectionHeading({ eyebrow, title, lead, className, highlights }: SectionHeadingProps) {
  return (
    <header className={cn('max-w-3xl', className)}>
      {eyebrow ? (
        <p className="eyebrow" data-reveal="up">
          {eyebrow}
        </p>
      ) : null}
      <ScrollText
        as="h2"
        text={title}
        highlights={highlights}
        className="text-fluid-title mt-2 font-serif font-bold text-foreground"
      />
      {lead ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base" data-reveal="up">
          {lead}
        </p>
      ) : null}
    </header>
  )
}
