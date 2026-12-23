import katex from 'katex'

interface MathFormulaProps {
  latex: string
  /** Short Arabic description announced to screen readers. */
  description: string
  className?: string
}

/** Server-rendered KaTeX block formula (display mode, LTR isolated). */
export function MathFormula({ latex, description, className }: MathFormulaProps) {
  const html = katex.renderToString(latex, {
    displayMode: true,
    throwOnError: false,
    strict: false,
    output: 'html',
  })

  return (
    <div
      dir="ltr"
      role="math"
      aria-label={description}
      className={`max-w-full overflow-x-auto overflow-y-hidden py-1 text-foreground ${className ?? ''}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
