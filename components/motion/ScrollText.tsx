import { Fragment, type ElementType } from 'react'
import { cn } from '@/lib/utils'

interface Token {
  text: string
  highlight: boolean
}

const PUNCTUATION_ONLY = /^[\p{P}\p{S}]+$/u

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Splits Arabic/English text into whole words only. Words are never broken into
 * characters, so Arabic shaping, ligatures and punctuation stay intact.
 */
export function tokenizeWords(text: string, highlights: string[] = []): Token[] {
  const phrases = [...new Set(highlights.filter(Boolean))].sort((a, b) => b.length - a.length)
  const parts = phrases.length
    ? text.split(new RegExp(`(${phrases.map(escapeRegExp).join('|')})`, 'g'))
    : [text]

  const raw: Token[] = []
  for (const part of parts) {
    if (!part) continue
    const highlight = phrases.includes(part)
    for (const word of part.split(/\s+/)) {
      if (word) raw.push({ text: word, highlight })
    }
  }

  const merged: Token[] = []
  let prefix = ''
  for (const token of raw) {
    if (!PUNCTUATION_ONLY.test(token.text)) {
      merged.push({ text: `${prefix}${token.text}`, highlight: token.highlight })
      prefix = ''
      continue
    }
    const previous = merged[merged.length - 1]
    if (previous && !token.highlight) {
      previous.text += token.text
    } else if (previous && token.highlight && prefix === '') {
      previous.text += token.text
    } else {
      prefix += token.text
    }
  }
  if (prefix && merged.length) merged[merged.length - 1].text += prefix

  return merged
}

interface ScrollTextProps {
  text: string
  as?: ElementType
  className?: string
  highlights?: string[]
  /** Use false when a parent timeline animates the words itself (for example the hero). */
  reveal?: boolean
  wordClassName?: string
}

/**
 * Word-by-word scroll reveal that keeps the full text in the server HTML.
 * Without JavaScript, or with reduced motion enabled, every word stays visible.
 */
export function ScrollText({
  text,
  as: Tag = 'p',
  className,
  highlights = [],
  reveal = true,
  wordClassName,
}: ScrollTextProps) {
  const tokens = tokenizeWords(text, highlights)

  return (
    <Tag className={cn('scroll-text', className)} data-reveal={reveal ? 'words' : undefined}>
      {tokens.map((token, index) => (
        <Fragment key={`${index}-${token.text}`}>
          {index > 0 ? ' ' : null}
          <span
            data-word=""
            data-hl={token.highlight ? '' : undefined}
            className={cn('inline-block align-bottom', token.highlight && 'scroll-hl', wordClassName)}
          >
            {token.text}
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}
