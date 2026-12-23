import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ChartCardProps {
  title: string
  description: string
  children: ReactNode
  footnote?: string
  className?: string
}

export function ChartCard({ title, description, children, footnote, className }: ChartCardProps) {
  return (
    <figure data-reveal="up" className={cn('panel flex min-w-0 flex-col p-4 sm:p-5', className)}>
      <figcaption className="sr-only">
        {title}. {description}
      </figcaption>
      <h3 className="font-serif text-lg font-bold text-foreground" aria-hidden="true">
        {title}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground" aria-hidden="true">
        {description}
      </p>
      <div className="mt-4 min-w-0 flex-1">{children}</div>
      {footnote ? <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{footnote}</p> : null}
    </figure>
  )
}
