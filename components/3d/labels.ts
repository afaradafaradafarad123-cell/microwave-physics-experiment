export type LabelTone = 'blue' | 'gold' | 'violet'

export interface OverlayLabel {
  id: string
  text: string
  /** World position in metres. */
  position: [number, number, number]
  tone?: LabelTone
  emphasis?: boolean
}

export type LabelElementMap = Map<string, HTMLDivElement>
