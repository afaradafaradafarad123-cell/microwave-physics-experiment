import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'gold'
type Size = 'md' | 'sm' | 'icon'

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-medium transition-[background-color,color,border-color,transform] duration-150 select-none disabled:pointer-events-none disabled:opacity-50 active:translate-y-px [&_svg]:shrink-0'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90',
  accent: 'bg-accent text-accent-foreground shadow-sm hover:bg-accent/90',
  outline: 'border border-border bg-transparent text-foreground hover:bg-muted hover:border-primary/40',
  ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
  gold: 'border border-gold/60 bg-gold/10 text-gold-strong hover:bg-gold/20',
}

const sizes: Record<Size, string> = {
  md: 'min-h-12 px-5 text-sm sm:text-[0.95rem] [&_svg]:size-4',
  sm: 'min-h-10 px-3.5 text-sm [&_svg]:size-4',
  icon: 'size-11 p-0 [&_svg]:size-[1.15rem]',
}

export function ActionButton({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], sizes[size], 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', className)}
      {...props}
    />
  )
}

export { base as actionButtonBase }
