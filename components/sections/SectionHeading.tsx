import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  lead?: string
  className?: string
}

export function SectionHeading({ eyebrow, title, lead, className }: SectionHeadingProps) {
  return (
    <header className={cn('max-w-3xl', className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="text-fluid-title mt-2 font-serif font-bold text-foreground">{title}</h2>
      {lead ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{lead}</p> : null}
    </header>
  )
}
