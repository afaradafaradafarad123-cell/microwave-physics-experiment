import type {
  ExperimentConfig,
  LabLayout,
  RunStats,
  SavedScenario,
  SimulationMetrics,
  TerminalSample,
} from '@/types/experiment'
import {
  POSITION_LABEL,
  SIGNAL_LEVELS,
  SIGNAL_MODEL,
  formatNumber,
  signalLevel,
  isPresetLayout,
} from '@/lib/simulation'
import { scenarioPositionLabel } from '@/lib/scenario'

export interface AnalysisInput {
  config: ExperimentConfig
  layout: LabLayout
  metrics: SimulationMetrics
  samples: TerminalSample[]
  throughputStats: RunStats
  signalStats: RunStats
  previous?: SavedScenario | null
}

export interface AnalysisBlock {
  id: string
  title: string
  body: string
  caution?: boolean
}

export interface ScientificAnalysis {
  summary: string
  blocks: AnalysisBlock[]
  limitations: string[]
  disclaimer: string
}

function resolvedStats(stats: RunStats, fallback: number) {
  return {
    initial: stats.initial ?? fallback,
    final: stats.final ?? fallback,
    min: stats.min ?? fallback,
    max: stats.max ?? fallback,
    avg: stats.avg ?? fallback,
  }
}

function positionLabelFor(config: ExperimentConfig, layout: LabLayout, metrics: SimulationMetrics): string {
  return isPresetLayout(layout, metrics.distance, config.position)
    ? POSITION_LABEL[config.position]
    : 'موضع مخصص'
}

export function buildScientificAnalysis(input: AnalysisInput): ScientificAnalysis {
  const { config, layout, metrics, previous } = input
  const throughput = resolvedStats(input.throughputStats, metrics.throughput)
  const signal = resolvedStats(input.signalStats, metrics.signal.estimateDbm)
  const posLabel = positionLabelFor(config, layout, metrics)
  const level = SIGNAL_LEVELS[signalLevel(signal.avg)]
  const changeFromBaseline = metrics.baseline > 0 ? ((throughput.avg - metrics.baseline) / metrics.baseline) * 100 : 0
  const variation = throughput.avg !== 0 ? ((throughput.max - throughput.min) / Math.abs(throughput.avg)) * 100 : 0
  const distanceText = `${formatNumber(metrics.distance, 1)} m`

  const summary = config.microwaveOn
    ? `تشير نتائج المحاكاة إلى أن متوسط معدل نقل البيانات بلغ ${formatNumber(throughput.avg, 2)} Mbit/s ومتوسط قوة الإشارة التقديرية ${formatNumber(signal.avg, 1)} dBm عند مسافة ${distanceText} مع الميكروويف في حالة ON (${posLabel}).`
    : `تشير نتائج المحاكاة إلى أن متوسط معدل نقل البيانات بلغ ${formatNumber(throughput.avg, 2)} Mbit/s ومتوسط قوة الإشارة التقديرية ${formatNumber(signal.avg, 1)} dBm عند مسافة ${distanceText} مع إيقاف الميكروويف (OFF).`

  const blocks: AnalysisBlock[] = []

  blocks.push({
    id: 'throughput',
    title: 'ماذا حدث لمعدل نقل البيانات؟',
    body: `تشير نتائج المحاكاة إلى أن معدل النقل بدأ عند ${formatNumber(throughput.initial, 2)} Mbit/s وانتهى عند ${formatNumber(throughput.final, 2)} Mbit/s، بمتوسط ${formatNumber(throughput.avg, 2)} Mbit/s (أدنى قيمة ${formatNumber(throughput.min, 2)} وأعلى قيمة ${formatNumber(throughput.max, 2)} Mbit/s). مقدار التغير الناتج عن التذبذب التوضيحي ±6% حول القيمة المتوقعة داخل النموذج يقارب ${formatNumber(variation, 1)}% بين أدنى وأعلى قراءة. ${
      config.microwaveOn
        ? `وبناءً على معامل التداخل التوضيحي I = ${formatNumber(metrics.interference, 3)}، يقل متوسط القراءات بنسبة ${formatNumber(Math.abs(changeFromBaseline), 1)}% عن خط الأساس (${formatNumber(metrics.baseline, 2)} Mbit/s).`
        : `الميكروويف متوقف، لذا تكون القيمة المتوقعة مساوية لخط الأساس ${formatNumber(metrics.baseline, 2)} Mbit/s.`
    }`,
  })

  blocks.push({
    id: 'signal',
    title: 'ماذا حدث لقوة الإشارة التقديرية؟',
    body: `قوة الإشارة المعروضة قيمة تقديرية من النموذج التعليمي: ${formatNumber(signal.initial, 1)} dBm في البداية، و${formatNumber(signal.final, 1)} dBm في النهاية، بمتوسط ${formatNumber(signal.avg, 1)} dBm (أدنى ${formatNumber(signal.min, 1)} وأعلى ${formatNumber(signal.max, 1)} dBm)، أي مستوى مقدر «${level.label}». هذه القيمة تُحسب من المعادلة RSSI_est = ${SIGNAL_MODEL.referenceDbm} − 10×${SIGNAL_MODEL.pathLossExponent}×log10(d/${SIGNAL_MODEL.referenceDistance}) − خسارة التداخل، ثم يُضاف إليها تذبذب انتشار توضيحي موثّق بحد أقصى ±${SIGNAL_MODEL.fadingMaxDb} dB. عند الإعدادات الحالية تكون خسارة المسار ${formatNumber(metrics.signal.pathLossDb, 2)} dB وخسارة التداخل ${formatNumber(metrics.signal.interferenceLossDb, 2)} dB، فيكون التقدير قبل التذبذب ${formatNumber(metrics.signal.estimateDbm, 1)} dBm. ليست قراءة فعلية من كرت الشبكة.`,
  })

  blocks.push({
    id: 'distance',
    title: 'كيف أثّرت المسافة؟',
    body: `المسافة بين الراوتر واللابتوب هي المتغير المستقل، وقيمتها الحالية ${distanceText}. تشير نتائج المحاكاة إلى أن خسارة المسار المفترضة في نموذج الإشارة بلغت ${formatNumber(metrics.signal.pathLossDb, 2)} dB مقارنة بـ 0 dB عند المسافة المرجعية ${SIGNAL_MODEL.referenceDistance} m (بأس ثابت n = ${SIGNAL_MODEL.pathLossExponent}، وهي قيمة افتراضية تعليمية). في نموذج معدل النقل، خط الأساس T_off(d) يتناقص مع زيادة d ليصل إلى ${formatNumber(metrics.baseline, 2)} Mbit/s عند المسافة الحالية، وهذا اتجاه متسق مع دراسات التداخل المنشورة في كون الإشارة تضعف مع الابتعاد، لكنه لا يحدد أرقامًا قابلة للتعميم.`,
  })

  const hypotheticalOn = config.microwaveOn
    ? metrics.throughput
    : Math.max(1, metrics.baseline * (1 - 0.72 * metrics.interference))

  blocks.push({
    id: 'microwave',
    title: 'كيف أثّرت حالة الميكروويف؟',
    body: config.microwaveOn
      ? `الميكروويف يعمل (ON) في ${posLabel}. تبلغ المسافات الهندسية r = ${formatNumber(metrics.geometry.r, 2)} m و s = ${formatNumber(metrics.geometry.s, 2)} m و p = ${formatNumber(metrics.geometry.p, 2)} m، ومنها يأتي معامل التداخل التوضيحي I = ${formatNumber(metrics.interference, 3)}. يُدخل هذا المعامل خسارة تقديرية مقدارها ${formatNumber(metrics.signal.interferenceLossDb, 2)} dB في نموذج قوة الإشارة، ويضرب معدل النقل في المعامل (1 − 0.72·I).`
      : `الميكروويف متوقف (OFF)، لذا فإن خسارة التداخل في النموذج تساوي 0 dB ومعامل I لا يدخل في معدل النقل الفعلي. لو كان الميكروويف يعمل في الموضع الحالي (${posLabel}) لكان التقدير عند نفس المسافة ${formatNumber(hypotheticalOn, 2)} Mbit/s ومعامل التداخل ${formatNumber(metrics.interference, 3)} — وهذه قيمة افتراضية للاستكشاف فقط ولا تُستخدم كنتيجة محفوظة.`,
  })

  if (previous) {
    const prevDistance = previous.distance
    const prevThroughput = previous.observedThroughput || previous.throughput
    const prevSignalAvg = previous.signalStats?.avg ?? previous.signalEstimate
    const deltaThroughput = throughput.avg - prevThroughput
    const deltaSignal = signal.avg - prevSignalAvg
    const directionThroughput = Math.abs(deltaThroughput) < 0.05 ? 'بقي دون تغيير يُذكر' : deltaThroughput > 0 ? `ارتفع بمقدار ${formatNumber(Math.abs(deltaThroughput), 2)} Mbit/s` : `انخفض بمقدار ${formatNumber(Math.abs(deltaThroughput), 2)} Mbit/s`
    const directionSignal = Math.abs(deltaSignal) < 0.05 ? 'بقي دون تغيير يُذكر' : deltaSignal > 0 ? `أصبح أعلى بـ ${formatNumber(Math.abs(deltaSignal), 1)} dBm` : `أصبح أقل بـ ${formatNumber(Math.abs(deltaSignal), 1)} dBm`
    blocks.push({
      id: 'previous',
      title: 'ماذا تغيّر مقارنة بآخر تجربة محفوظة؟',
      body: `آخر تجربة محفوظة هي «${previous.name}» عند ${formatNumber(prevDistance, 1)} m وبحالة ${previous.microwaveOn ? 'ON' : 'OFF'} (${scenarioPositionLabel(previous)}). بالمقارنة معها، ${directionThroughput} في متوسط معدل النقل، و${directionSignal} في متوسط قوة الإشارة التقديرية. ${previous.microwaveOn === config.microwaveOn ? 'حالة الميكروويف متطابقة بين التجربتين.' : 'اختلاف حالة الميكروويف بين التجربتين يفسّر جزءًا من الفرق، مع ضرورة الانتباه إلى أن اختلاف المسافة أو الموضع إن وُجد يمنع نسب الفرق لعامل واحد فقط.'}`,
    })
  } else {
    blocks.push({
      id: 'previous',
      title: 'المقارنة مع تجربة سابقة',
      body: 'لا توجد تجربة محفوظة سابقة صالحة للمقارنة. احفظ هذه النتائج ثم نفّذ تجربة بظرف مختلف (مسافة أو حالة ميكروويف أو موضع) لعرض مقارنة مبنية على القيم الفعلية للنتيجتين.',
    })
  }

  const limitations = [
    'جميع القيم ناتجة عن نموذج رياضي تعليمي بمعاملات افتراضية (72، 0.18، 0.50، 0.20، 0.30، 0.72، n = 3، وخسارة تداخل قصوى 6 dB) وليست ثوابت تجريبية.',
    'قوة الإشارة التقديرية (dBm) لا تُقاس من كرت الشبكة، ولا تُشتق من معدل النقل Mbit/s؛ النموذجان منفصلان ومستقلان.',
    'المحاكاة لا تنمذج الجدران ولا الانعكاسات الحقيقية ولا التداخل من شبكات مجاورة ولا خصائص الفرن الفعلية.',
    'الأدلة المنشورة تصف اتجاهات عامة، ولا يجوز نقل أرقامها (مثل 25% عند 25 m أو packets per second) إلى هذه التجربة.',
    `تحتاج هذه النتيجة إلى التحقق بقياسات فعلية متكررة ومضبوطة (مثل iperf3 وأداة قياس RSSI) قبل أي استنتاج علمي.`,
  ]

  return {
    summary,
    blocks,
    limitations,
    disclaimer: 'تشير نتائج المحاكاة إلى العلاقات داخل النموذج التعليمي فقط، ولا تُعد إثباتًا لفرضية علمية.',
  }
}
