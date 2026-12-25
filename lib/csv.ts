import type { RunStats, SavedScenario, ScenarioOutput } from '@/types/experiment'
import { SIGNAL_MODEL_LABEL, SIGNAL_SOURCE_LABEL, formatNumber } from '@/lib/simulation'
import { scenarioPositionLabel } from '@/lib/scenario'

const VALUE_CLASSIFICATION = 'محاكاة توضيحية — ليست قياسًا فعليًا'
const SIGNAL_CLASSIFICATION = `${SIGNAL_MODEL_LABEL} — ${SIGNAL_SOURCE_LABEL}`

const HISTORY_COLUMNS = [
  'الاسم',
  'التاريخ والوقت',
  'المسافة بين الراوتر واللابتوب (m)',
  'حالة الميكروويف (ON/OFF)',
  'موضع الميكروويف',
  'معدل النقل التقديري من النموذج (Mbit/s)',
  'متوسط معدل النقل المحاكى (Mbit/s)',
  'أول قراءة معدل نقل محاكى (Mbit/s)',
  'آخر قراءة معدل نقل محاكى (Mbit/s)',
  'أقل معدل نقل محاكى (Mbit/s)',
  'أعلى معدل نقل محاكى (Mbit/s)',
  'خط الأساس عند إيقاف الميكروويف (Mbit/s)',
  'معامل التداخل التوضيحي I',
  'قوة الإشارة التقديرية من النموذج التعليمي (dBm)',
  'متوسط قوة الإشارة التقديرية (dBm)',
  'أقل قوة إشارة تقديرية (dBm)',
  'أعلى قوة إشارة تقديرية (dBm)',
  'مدة المحاكاة (s)',
  'تصنيف معدل النقل',
  'تصنيف قوة الإشارة',
  'ملاحظة',
] as const

function escapeCell(value: string): string {
  const needsQuotes = /[",\n\r]/.test(value)
  const escaped = value.replace(/"/g, '""')
  return needsQuotes ? `"${escaped}"` : escaped
}

function statValue(stats: RunStats, key: keyof RunStats, digits: number, fallback = ''): string {
  const value = stats[key]
  return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(digits) : fallback
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ar-EG')
  } catch {
    return iso
  }
}

export function scenarioToRow(item: SavedScenario): string[] {
  return [
    item.name,
    formatDate(item.createdAt),
    item.distance.toFixed(1),
    item.microwaveOn ? 'ON' : 'OFF',
    scenarioPositionLabel(item),
    item.throughput.toFixed(2),
    item.observedThroughput.toFixed(2),
    statValue(item.throughputStats, 'initial', 2),
    statValue(item.throughputStats, 'final', 2),
    statValue(item.throughputStats, 'min', 2),
    statValue(item.throughputStats, 'max', 2),
    item.baseline.toFixed(2),
    item.interference.toFixed(3),
    item.signalEstimate.toFixed(1),
    statValue(item.signalStats, 'avg', 1),
    statValue(item.signalStats, 'min', 1),
    statValue(item.signalStats, 'max', 1),
    String(item.duration),
    VALUE_CLASSIFICATION,
    SIGNAL_CLASSIFICATION,
    item.legacy ? `${item.label} — تجربة قديمة بدون سلسلة زمنية محفوظة` : item.label,
  ]
}

/** UTF-8 CSV with a BOM so Arabic text opens correctly in Excel. */
export function buildCsv(items: SavedScenario[]): string {
  const rows = [HISTORY_COLUMNS.join(','), ...items.map((item) => scenarioToRow(item).map(escapeCell).join(','))]
  return `\uFEFF${rows.join('\r\n')}\r\n`
}

const RUN_META_HEADER = [
  'اسم التجربة',
  'التاريخ والوقت',
  'المسافة بين الراوتر واللابتوب (m)',
  'حالة الميكروويف (ON/OFF)',
  'موضع الميكروويف',
  'مدة المحاكاة (s)',
  'معامل التداخل التوضيحي I',
  'خط الأساس عند إيقاف الميكروويف (Mbit/s)',
  'معدل النقل التقديري من النموذج (Mbit/s)',
  'قوة الإشارة التقديرية من النموذج قبل التذبذب (dBm)',
  'تصنيف معدل النقل',
  'تصنيف قوة الإشارة',
] as const

const RUN_SERIES_HEADER = [
  'الثانية (s)',
  'معدل النقل المحاكى (Mbit/s)',
  'البيانات المنقولة في الثانية (MBytes)',
  'قوة الإشارة التقديرية (dBm)',
  'التذبذب التوضيحي المطبق على تقدير الإشارة (dB)',
  'معامل التداخل التوضيحي I',
  'تصنيف القيمة',
] as const

/** Per-experiment export for the final results screen. */
export function buildRunCsv(output: ScenarioOutput): string {
  const { config, metrics, samples } = output
  const rows: string[] = []

  rows.push(RUN_META_HEADER.join(','))
  rows.push(
    [
      output.name,
      formatDate(output.createdAt),
      formatNumber(metrics.distance, 2),
      config.microwaveOn ? 'ON' : 'OFF',
      scenarioPositionLabel({
        layout: output.layout,
        distance: metrics.distance,
        position: config.position,
      }),
      String(config.duration),
      metrics.interference.toFixed(3),
      metrics.baseline.toFixed(2),
      metrics.throughput.toFixed(2),
      metrics.signal.estimateDbm.toFixed(1),
      VALUE_CLASSIFICATION,
      SIGNAL_CLASSIFICATION,
    ]
      .map(escapeCell)
      .join(','),
  )
  rows.push('')
  rows.push(RUN_SERIES_HEADER.join(','))

  for (const sample of samples) {
    rows.push(
      [
        String(sample.second),
        sample.throughput.toFixed(2),
        sample.transferMB.toFixed(3),
        sample.rssi.toFixed(1),
        (Number.isFinite(sample.fadingDb) ? sample.fadingDb : 0).toFixed(2),
        metrics.interference.toFixed(3),
        `${VALUE_CLASSIFICATION} — ${SIGNAL_CLASSIFICATION}`,
      ]
        .map(escapeCell)
        .join(','),
    )
  }

  const count = samples.length
  if (count > 0) {
    const avgThroughput = samples.reduce((sum, item) => sum + item.throughput, 0) / count
    const avgSignal = samples.reduce((sum, item) => sum + item.rssi, 0) / count
    const totalMB = samples[samples.length - 1].cumulativeMB
    rows.push(
      [
        'الإجمالي / المتوسط',
        avgThroughput.toFixed(2),
        totalMB.toFixed(3),
        avgSignal.toFixed(1),
        '',
        metrics.interference.toFixed(3),
        `${VALUE_CLASSIFICATION} — ${SIGNAL_CLASSIFICATION}`,
      ]
        .map(escapeCell)
        .join(','),
    )
  }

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

export function exportRunCsv(output: ScenarioOutput): boolean {
  if (output.samples.length === 0) return false
  const stamp = new Date().toISOString().slice(0, 10)
  downloadTextFile(`wifi-lab-result-${stamp}.csv`, buildRunCsv(output), 'text/csv;charset=utf-8')
  return true
}

export interface ReportCsvRow {
  distance: number
  off: number
  on: number
  interference: number
  reductionPct: number
  signalOnDbm: number
}

/** Report table export (MICROWAVE LAB) — simulated values, labelled as such. */
export function buildReportCsv(rows: ReportCsvRow[]): string {
  const lines: string[] = [
    ['MICROWAVE LAB'].map(escapeCell).join(','),
    ['إعداد الطالب', 'Abd Al-Rahman Hisham'].map(escapeCell).join(','),
    ['تصنيف البيانات', VALUE_CLASSIFICATION].map(escapeCell).join(','),
    ['تصنيف قوة الإشارة', SIGNAL_CLASSIFICATION].map(escapeCell).join(','),
    '',
    [
      'المسافة بين الراوتر واللابتوب (m)',
      'معدل النقل المحاكى OFF (Mbit/s)',
      'معدل النقل المحاكى ON (Mbit/s)',
      'معامل التداخل التوضيحي I',
      'الانخفاض (%)',
      'قوة الإشارة التقديرية عند ON (dBm)',
    ]
      .map(escapeCell)
      .join(','),
    ...rows.map((row) =>
      [
        row.distance.toFixed(1),
        row.off.toFixed(2),
        row.on.toFixed(2),
        row.interference.toFixed(3),
        row.reductionPct.toFixed(1),
        row.signalOnDbm.toFixed(1),
      ]
        .map(escapeCell)
        .join(','),
    ),
  ]
  return `\uFEFF${lines.join('\r\n')}\r\n`
}

export function exportReportCsv(rows: ReportCsvRow[]): boolean {
  if (rows.length === 0) return false
  const stamp = new Date().toISOString().slice(0, 10)
  downloadTextFile(`microwave-lab-report-${stamp}.csv`, buildReportCsv(rows), 'text/csv;charset=utf-8')
  return true
}
