'use client'

import { useId, useState, type ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InfoTipProps {
  /** Accessible name for the trigger button, e.g. "شرح وحدة Mbit/s". */
  label: string
  children: ReactNode
  className?: string
}

/** Small scientific-term / unit tooltip that opens on hover, focus, or tap. */
export function InfoTip({ label, children, className }: InfoTipProps) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <span className={cn('relative inline-flex align-middle', className)}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        onClick={() => setOpen((value) => !value)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
        }}
      >
        <Info className="size-3.5" aria-hidden="true" />
      </button>
      {open ? (
        <span
          role="tooltip"
          id={id}
          className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-[min(17rem,74vw)] -translate-x-1/2 whitespace-normal rounded-xl border border-border bg-popover px-3 py-2 text-right text-xs leading-relaxed font-normal text-popover-foreground shadow-lg"
        >
          {children}
        </span>
      ) : null}
    </span>
  )
}
