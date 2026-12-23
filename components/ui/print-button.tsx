'use client'

import { Printer } from 'lucide-react'
import { ActionButton } from './action-button'

interface PrintButtonProps {
  label?: string
  variant?: 'primary' | 'accent' | 'outline' | 'gold'
  className?: string
}

export function PrintButton({ label = 'طباعة / حفظ PDF', variant = 'primary', className }: PrintButtonProps) {
  return (
    <ActionButton type="button" variant={variant} onClick={() => window.print()} className={className}>
      <Printer aria-hidden="true" />
      {label}
    </ActionButton>
  )
}
