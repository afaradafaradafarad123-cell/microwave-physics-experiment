import type { SavedScenario } from '@/types/experiment'
import { POSITION_LABEL } from '@/lib/simulation'

const COLUMNS = [
  'الاسم',
  'التاريخ والوقت',
  'المسافة بين الراوتر واللابتوب (m)',
  'حالة الميكروويف',
  'موضع الميكروويف',
  'معدل النقل المحاكى (Mbit/s)',
  'متوسط القراءات المولّدة (Mbit/s)',
  'خط الأساس عند إيقاف الميكروويف (Mbit/s)',
  'معامل التداخل التوضيحي I',
  'مدة المحاكاة (s)',
  'ملاحظة',
] as const

function escapeCell(value: string): string {
  const needsQuotes = /[",\n\r]/.test(value)
  const escaped = value.replace(/"/g, '""')
  return needsQuotes ? `"${escaped}"` : escaped
}

export function scenarioToRow(item: SavedScenario): string[] {
  return [
    item.name,
    new Date(item.createdAt).toLocaleString('ar-EG'),
    item.distance.toFixed(1),
    item.microwaveOn ? 'ON' : 'OFF',
    POSITION_LABEL[item.position],
    item.throughput.toFixed(2),
    item.observedThroughput.toFixed(2),
    item.baseline.toFixed(2),
    item.interference.toFixed(3),
    String(item.duration),
    item.label,
  ]
}

/** UTF-8 CSV with a BOM so Arabic text opens correctly in Excel. */
export function buildCsv(items: SavedScenario[]): string {
  const rows = [COLUMNS.join(','), ...items.map((item) => scenarioToRow(item).map(escapeCell).join(','))]
  return `\uFEFF${rows.join('\r\n')}\r\n`
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportHistoryCsv(items: SavedScenario[]): boolean {
  if (items.length === 0) return false
  const stamp = new Date().toISOString().slice(0, 10)
  downloadTextFile(`wifi-lab-history-${stamp}.csv`, buildCsv(items), 'text/csv;charset=utf-8')
  return true
}
