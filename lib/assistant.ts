import type { ExperimentStatus, SimulationMetrics } from '@/types/experiment'
import type { ExperimentConfig } from '@/types/experiment'
import {
  SIGNAL_MODEL,
  SIGNAL_LEVELS,
  formatNumber,
  signalLevel,
} from '@/lib/simulation'
import { publishedStudies } from '@/data/studies'

export interface AssistantContext {
  config: ExperimentConfig
  metrics: SimulationMetrics
  status: ExperimentStatus
  positionLabel: string
  liveSignal: number
}

export interface AssistantReply {
  topicId: string
  title: string
  paragraphs: string[]
  steps?: string[]
  related: string[]
  usedCurrentValues: boolean
}

export interface AssistantTopic {
  id: string
  title: string
  question: string
  keywords: string[]
  answer: (ctx: AssistantContext) => Omit<AssistantReply, 'topicId' | 'related'> & { related?: string[] }
}

export const ASSISTANT_DISCLOSURE =
  'مساعد تعليمي محلي: يطابق سؤالك مع شروح علمية مُعدّة مسبقًا داخل الموقع — ليس نموذج ذكاء اصطناعي حيًا، ولا يتصل بأي خدمة خارجية.'

export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ؤئ]/g, 'ي')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const STATUS_TEXT: Record<ExperimentStatus, string> = {
  idle: 'جاهزة (لم تبدأ بعد)',
  countdown: 'في العدّ التنازلي',
  running: 'قيد التشغيل',
  paused: 'متوقفة مؤقتًا',
  done: 'مكتملة',
}

export const TOPICS: AssistantTopic[] = [
  {
    id: 'research-question',
    title: 'سؤال البحث',
    question: 'ما هو سؤال البحث؟',
    keywords: ['سؤال البحث', 'سؤال', 'بحث', 'الهدف من البحث', 'research question', 'ماذا يدرس'],
    answer: () => ({
      title: 'سؤال البحث',
      paragraphs: [
        'سؤال البحث هو: «كيف تؤثر المسافة بين راوتر الواي فاي واللابتوب على معدل نقل البيانات (Mbit/s) في شبكة بتردد 2.4 GHz، مع إيقاف الميكروويف وتشغيله؟»',
        'المتغير المستقل هو المسافة، والمتغير التابع هو معدل نقل البيانات، والمتغير المقارن الرئيسي هو حالة فرن الميكروويف (OFF / ON) مع دراسة موضعه.',
        'الموقع يستكشف هذا السؤال بمحاكاة رياضية تعليمية شفافة، لا بقياسات ميدانية حقيقية.',
      ],
      usedCurrentValues: false,
      related: ['independent-variable', 'dependent-variable', 'methodology'],
    }),
  },
  {
    id: 'independent-variable',
    title: 'المتغير المستقل',
    question: 'ما هو المتغير المستقل؟',
    keywords: ['المتغير المستقل', 'متغير مستقل', 'independent variable', 'المتغيرات', 'المسافه المستقله'],
    answer: (ctx) => ({
      title: 'المتغير المستقل (Independent variable)',
      paragraphs: [
        'المتغير المستقل هو العامل الذي نتحكم فيه ونغيّره بانتظام لنسأل: كيف يؤثر في النتيجة؟ في هذا البحث هو المسافة بين الراوتر واللابتوب، ويُرمز لها d وتُقاس بالمتر (m).',
        `قيمته الحالية في المختبر: d = ${formatNumber(ctx.metrics.distance, 1)} m (المدى 1–10 m بخطوة 0.5 m).`,
        'عند تغيير المسافة نتوقع تغيّر معدل النقل وقوة الإشارة التقديرية، مع إبقاء بقية العوامل ثابتة.',
      ],
      usedCurrentValues: true,
      related: ['dependent-variable', 'controlled-variables'],
    }),
  },
  {
    id: 'dependent-variable',
    title: 'المتغير التابع',
    question: 'ما هو المتغير التابع؟',
    keywords: ['المتغير التابع', 'متغير تابع', 'dependent variable', 'النتيجه المقاسه', 'التابع'],
    answer: (ctx) => ({
      title: 'المتغير التابع (Dependent variable)',
      paragraphs: [
        'المتغير التابع هو النتيجة التي نلاحظها ونقيسها؛ إنه يعتمد على المتغير المستقل. هنا هو معدل نقل البيانات بوحدة Mbit/s.',
        `القيمة المتوقعة من النموذج عند إعداداتك الحالية: ${formatNumber(ctx.metrics.throughput, 2)} Mbit/s (خط الأساس عند إيقاف الميكروويف: ${formatNumber(ctx.metrics.baseline, 2)} Mbit/s).`,
        'أضفنا أيضًا قراءة تعليمية مستقلة لقوة الإشارة التقديرية بوحدة dBm، وهي ليست بديلًا عن معدل النقل ولا تُشتق منه.',
      ],
      usedCurrentValues: true,
      related: ['independent-variable', 'throughput', 'signal-strength'],
    }),
  },
  {
    id: 'controlled-variables',
    title: 'المتغيرات المضبوطة',
    question: 'ما هي المتغيرات المضبوطة؟',
    keywords: ['المتغيرات المضبوطه', 'المتغيرات المضبوطة', 'متغيرات مضبوطه', 'controlled variables', 'العوامل الثابته', 'ثابته'],
    answer: () => ({
      title: 'المتغيرات المضبوطة (Controlled variables)',
      paragraphs: [
        'المتغيرات المضبوطة هي العوامل التي نُبقيها ثابتة حتى لا تختلط آثارها بأثر المتغير المستقل.',
        'في هذا البحث: تردد الشبكة 2.4 GHz، تهيئة الراوتر والقناة، الجهاز المستخدم، مدة اختبار iperf3، بيئة الغرفة، وطريقة القياس.',
        'في المحاكاة: النموذج الرياضي نفسه ومعاملاته، ومدة الاختبار المختارة، ونفس الإحداثيات المكانية للأجهزة.',
      ],
      usedCurrentValues: false,
      related: ['methodology', 'independent-variable'],
    }),
  },
  {
    id: 'wifi',
    title: 'كيف يعمل الواي فاي؟',
    question: 'كيف يعمل الواي فاي؟',
    keywords: ['واي فاي', 'الواي فاي', 'wifi', 'wi fi', 'الشبكه اللاسلكيه', 'كيف يعمل', 'الراوتر واللابتوب', 'wifi communication'],
    answer: () => ({
      title: 'اتصال الواي فاي (Wi-Fi communication)',
      paragraphs: [
        'يرسل الراوتر البيانات المرمّزة كموجات راديوية على قناة داخل نطاق الترددات المتاح، ويستقبلها كرت الشبكة في اللابتوب.',
        'بعد كل جزء من البيانات يرسل المستقبل إشعارًا بالاستلام (ACK)؛ وإذا وصلت الحزمة تالفة أو متأخرة يُعاد إرسالها، وهذا يخفض معدل النقل الفعلي.',
        'لذلك قد تنخفض سرعة النقل عند الابتعاد عن الراوتر أو عند وجود تداخل، حتى لو بقي الاتصال ظاهرًا.',
      ],
      steps: [
        'الراوتر يرمّز البيانات إلى إشارة راديوية.',
        'كرت الشبكة يستقبل الإشارة ويفك ترميزها.',
        'يُرسل تأكيد استلام (ACK) للراوتر.',
        'تُعاد الحزم التالفة، فينخفض معدل النقل.',
      ],
      usedCurrentValues: false,
      related: ['frequency', 'throughput', 'signal-strength'],
    }),
  },
  {
    id: 'frequency',
    title: 'نطاق 2.4 GHz',
    question: 'ما معنى تردد 2.4 GHz؟',
    keywords: ['2.4', '2,4', '2.45', 'جيغاهرتز', 'جيجاهرتز', 'ghz', 'التردد', 'تردد', 'نطاق', 'frequency', '2.4 ghz'],
    answer: () => ({
      title: 'تردد 2.4 GHz',
      paragraphs: [
        '2.4 GHz تعني 2.4 مليار ذبذبة في الثانية. طول الموجة عندها نحو 12.5 سنتيمترًا.',
        'نطاق 2.4 GHz للواي فاي يمتد تقريبًا من 2.400 إلى 2.4835 GHz ويُقسّم إلى قنوات متداخلة؛ يستعمله كثير من الأجهزة مثل البلوتوث وبعض الكاميرات والألعاب.',
        'فرن الميكروويف المنزلي يعمل عادة قرب 2.45 GHz، أي بين قنوات الواي فاي، ولهذا يُعد مصدر تداخل محتملًا عندما يعمل.',
      ],
      usedCurrentValues: false,
      related: ['microwave-interference', 'em-waves', 'wifi'],
    }),
  },
  {
    id: 'em-waves',
    title: 'الموجات الكهرومغناطيسية',
    question: 'ما هي الموجات الكهرومغناطيسية؟',
    keywords: ['الموجات الكهرومغناطيسيه', 'الكهرومغناطيسيه', 'موجه كهرومغناطيسيه', 'electromagnetic', 'الموجات', 'الطيف الكهرومغناطيسي'],
    answer: () => ({
      title: 'الموجات الكهرومغناطيسية (Electromagnetic waves)',
      paragraphs: [
        'الموجة الكهرومغناطيسية اهتزاز متزامن للمجال الكهربائي والمجال المغناطيسي، ينتشر في الفراغ بسرعة الضوء تقريبًا ولا يحتاج إلى وسط مادي.',
        'تختلف الموجات الكهرومغناطيسية في ترددها وطولها الموجي: الضوء المرئي والموجات الراديوية وميكروويف المستهلك كلها من العائلة نفسها، لكن لكل منها نطاق تردد مختلف.',
        'موجات الواي فاي عند 2.4 GHz وموجات فرن الميكروويف قرب 2.45 GHz متقاربة جدًا في التردد؛ ولهذا يمكن أن يتداخلا.',
      ],
      usedCurrentValues: false,
      related: ['frequency', 'microwave-interference'],
    }),
  },
  {
    id: 'microwave-interference',
    title: 'تداخل الميكروويف',
    question: 'كيف يؤثر الميكروويف على الواي فاي؟',
    keywords: ['تداخل الميكروويف', 'الميكروويف', 'ميكروويف', 'microwave', 'تداخل', 'التداخل', 'فرن', 'emi', 'interference', 'تشويش'],
    answer: (ctx) => {
      const { config, metrics } = ctx
      const stateLine = config.microwaveOn
        ? `الميكروويف حاليًا ON في ${ctx.positionLabel}، ومعامل التداخل التوضيحي I = ${formatNumber(metrics.interference, 3)}، أي خفض تقديري لمعدل النقل بنسبة ${formatNumber(metrics.degradationPct, 1)}% عن خط الأساس.`
        : `الميكروويف حاليًا OFF. لو شغّلته في ${ctx.positionLabel} فسيصبح معامل التداخل التوضيحي I ≈ ${formatNumber(metrics.interference, 3)} (محسوبًا من الهندسة الحالية).`
      return {
        title: 'التداخل الكهرومغناطيسي من الميكروويف (EMI)',
        paragraphs: [
          'فرن الميكروويف يولّد موجات قوية قرب 2.45 GHz لتحريك جزيئات الماء في الطعام. رغم أن باب الفرن مدرّع، فقد تتسرب كميات صغيرة، خصوصًا مع الأفران القديمة أو التالفة.',
          'إذا وصلت هذه الطاقة إلى قناة الواي فاي، ترتفع نسبة الخطأ في الحزم فيُعيد الراوتر واللابتوب الإرسال أكثر، فينخفض معدل النقل. قوة الإشارة قد تتأثر أيضًا لكن الأثر الأكبر عادة على جودة الاتصال ومعدل النقل.',
          stateLine,
          'في النموذج التعليمي: I = 0.50·e^(−r/2.5) + 0.20·e^(−s/2.5) + 0.30·e^(−p/1.5)، حيث r بُعد الفرن عن اللابتوب، وs عن الراوتر، وp عن مسار الإشارة. قرب الفرن من اللابتوب أو من المسار يزيد الأثر.',
        ],
        usedCurrentValues: true,
        related: ['math-model', 'limits', 'published-research'],
      }
    },
  },
  {
    id: 'attenuation',
    title: 'التخميد وضعف الإشارة',
    question: 'ما هو تخميد الإشارة؟',
    keywords: ['التخميد', 'تخميد', 'attenuation', 'ضعف الاشاره', 'تضعف', 'المسافه', 'الابتعاد', 'الجدران', 'انعكاس'],
    answer: (ctx) => ({
      title: 'التخميد (Attenuation)',
      paragraphs: [
        'التخميد هو فقدان طاقة الإشارة تدريجيًا مع انتشارها في المكان. يزداد الفقد مع المسافة، وعند عبور الجدران أو الأجسام، وقد تصل نسخ منعكسة من الإشارة فتتعارض مع الأصلية (تعدد المسارات).',
        `في نموذج الإشارة التعليمي هنا: خسارة المسار = 10·n·log10(d/d_ref) بأس n = ${SIGNAL_MODEL.pathLossExponent}. عند d = ${formatNumber(ctx.metrics.distance, 1)} m بلغت الخسارة ${formatNumber(ctx.metrics.signal.pathLossDb, 2)} dB مقارنة بـ 0 dB عند 1 m.`,
        'هذه معاملات افتراضية للتعليم، وليست قياسات معايرة. القيمة الفعلية تعتمد على الغرفة والجدران والهوائيات.',
      ],
      usedCurrentValues: true,
      related: ['signal-strength', 'math-model'],
    }),
  },
  {
    id: 'signal-strength',
    title: 'قوة إشارة Wi-Fi (dBm)',
    question: 'ما هي قوة إشارة Wi-Fi بوحدة dBm؟',
    keywords: ['قوه الاشاره', 'قوة الاشارة', 'قوة اشارة', 'اشاره', 'إشارة', 'dbm', 'ديسبل', 'signal strength', 'مقياس الاشاره', 'الرسبي'],
    answer: (ctx) => {
      const { signal } = ctx.metrics
      const level = SIGNAL_LEVELS[signalLevel(ctx.liveSignal)]
      return {
        title: 'قوة إشارة Wi-Fi التقديرية (dBm)',
        paragraphs: [
          'قوة الإشارة المستقبلة تُقاس عادة بوحدة dBm، وهي مقياس لوغاريتمي للقدرة بالنسبة إلى 1 ملي واط. كلما اقتربت القيمة من الصفر كانت الإشارة أقوى: −40 dBm قوية جدًا، و−80 dBm ضعيفة.',
          `القيمة الحالية في الموقع تقديرية من النموذج: ${formatNumber(ctx.liveSignal, 1)} dBm (المستوى المقدر: ${level.label}). القيمة قبل تذبذب الانتشار التوضيحي: ${formatNumber(signal.estimateDbm, 1)} dBm.`,
          'هذه ليست قراءة فعلية من كرت الشبكة. معادلة النموذج: RSSI_est = RSSI_ref − 10·n·log10(d/d_ref) − Interference_loss، بمعاملات تعليمية: RSSI_ref = −32 dBm عند 1 m، n = 3، وخسارة تداخل قصوى 6 dB عندما يكون الميكروويف ON.',
          'المعادلة تُحسب بشكل مستقل تمامًا عن معدل النقل Mbit/s؛ لا نستخرج dBm من Mbit/s.',
        ],
        steps: [
          `نبدأ بالقيمة المرجعية ${SIGNAL_MODEL.referenceDbm} dBm عند ${SIGNAL_MODEL.referenceDistance} m.`,
          `نطرح خسارة المسار 10 × ${SIGNAL_MODEL.pathLossExponent} × log10(d) = ${formatNumber(signal.pathLossDb, 2)} dB.`,
          `نطرح خسارة التداخل (إن كان الميكروويف ON) = ${formatNumber(signal.interferenceLossDb, 2)} dB.`,
          `نحصل على التقدير ${formatNumber(signal.estimateDbm, 1)} dBm، ثم يُضاف تذبذب انتشار توضيحي محدود (±${SIGNAL_MODEL.fadingMaxDb} dB).`,
        ],
        usedCurrentValues: true,
        related: ['rssi', 'math-model', 'limits'],
      }
    },
  },
  {
    id: 'rssi',
    title: 'قراءة RSSI',
    question: 'ما معنى RSSI؟',
    keywords: ['rssi', 'مؤشر قوه الاستقبال', 'قوه الاستقبال', 'قراءه الاشاره', 'كرت الشبكه', 'ديسبل ميلي واط'],
    answer: (ctx) => ({
      title: 'RSSI — مؤشر قوة الإشارة المستقبلة',
      paragraphs: [
        'RSSI اختصار لـ Received Signal Strength Indicator، أي مؤشر قوة الإشارة المستقبلة، ويُعرض عادة بوحدة dBm.',
        'في هذا الموقع جميع قيم dBm هي قيم تقديرية محسوبة من النموذج التعليمي، ولا يوجد اتصال حقيقي بكرت الشبكة لقياس RSSI.',
        `القراءة الحالية: ${formatNumber(ctx.liveSignal, 1)} dBm — «قوة إشارة تقديرية من النموذج التعليمي»، وليست قراءة فعلية من كرت الشبكة.`,
      ],
      usedCurrentValues: true,
      related: ['signal-strength', 'limits'],
    }),
  },
  {
    id: 'throughput',
    title: 'معدل نقل البيانات (Mbit/s)',
    question: 'ما هو معدل نقل البيانات؟',
    keywords: ['معدل النقل', 'معدل نقل', 'السرعه', 'سرعة النقل', 'throughput', 'mbit', 'ميغابت', 'ميجابت', 'bitrate', 'نقل البيانات', 'اداء الشبكه'],
    answer: (ctx) => ({
      title: 'معدل نقل البيانات (Throughput)',
      paragraphs: [
        'معدل نقل البيانات هو كمية البيانات التي تُنقل فعليًا في وحدة الزمن، ويُقاس هنا بوحدة Mbit/s أي مليون بت في الثانية.',
        `الشاشات الحية تعرض القراءات المحاكاة الحالية، بينما القيمة المتوقعة من النموذج عند إعداداتك الحالية هي ${formatNumber(ctx.metrics.throughput, 2)} Mbit/s (خط الأساس بدون ميكروويف: ${formatNumber(ctx.metrics.baseline, 2)} Mbit/s).`,
        'في النموذج: T_off(d) = max(8, 72 / (1 + 0.18·(d−1)^1.6)) عند إيقاف الميكروويف، و T_on = max(1, T_off·(1 − 0.72·I)) عند تشغيله.',
        'القراءات أثناء التشغيل تتضمن تذبذبًا توضيحيًا ±6% لمحاكاة تغير القياسات، أما القيمة المتوقعة فتأتي من المعادلة مباشرة.',
      ],
      usedCurrentValues: true,
      related: ['units', 'math-model', 'dependent-variable'],
    }),
  },
  {
    id: 'units',
    title: 'الفرق بين Mbit/s و MBytes',
    question: 'ما الفرق بين Mbit/s و MBytes؟',
    keywords: ['mbits', 'mbit', 'mbytes', 'mbyte', 'ميغابت', 'ميجابت', 'ميجابايت', 'ميجا بايت', 'بايت', 'bit', 'byte', 'الوحدات', 'وحده', 'الفرق بين', 'mbps'],
    answer: (ctx) => ({
      title: 'Mbit/s مقابل MBytes',
      paragraphs: [
        'Mbit/s (ميغابت في الثانية) وحدة معدل نقل: كم مليون بت ينتقل في كل ثانية. MBytes (ميغابايت) وحدة حجم بيانات: كم مليون بايت انتقلت.',
        'البايت يساوي 8 بتات، ولذلك: الحجم بالـ MBytes = معدل النقل Mbit/s × الزمن بالثواني ÷ 8.',
        `مثال من تجربتك: عند معدل ${formatNumber(ctx.metrics.throughput, 2)} Mbit/s تنتقل في ثانية واحدة ${formatNumber(ctx.metrics.throughput / 8, 2)} MBytes.`,
        'لا تخلط بين الوحدتين: Mbit/s يصف السرعة، وMBytes يصف الكمية المتراكمة. ملاحظة: 1 MBytes هنا = 10^6 بايت (وحدات عشرية).',
      ],
      steps: [
        'حوّل الميغابت إلى بتات: 1 Mbit = 1,000,000 bit.',
        'اقسم على 8 للحصول على البايتات: 1 Mbit = 125,000 Byte.',
        'اضرب في عدد الثواني لتحصل على الحجم الكلي بالبايت.',
      ],
      usedCurrentValues: true,
      related: ['throughput', 'iperf3'],
    }),
  },
  {
    id: 'iperf3',
    title: 'أداة iperf3',
    question: 'ما هي أداة iperf3؟',
    keywords: ['iperf', 'iperf3', 'أداة القياس', 'اختبار السرعه', 'يقيس سرعه الشبكه', 'terminal', 'الواجهه التوضيحيه'],
    answer: () => ({
      title: 'iperf3',
      paragraphs: [
        'iperf3 أداة مجانية لقياس أداء الشبكات: يشغّل جهازٌ خادمًا (iperf3 -s) ويشغّل جهاز آخر عميلًا (iperf3 -c عنوان الخادم -t 10 -i 1)، فيقيس معدل نقل البيانات بينهما بوحدة Mbit/s.',
        'تعرض الأداة لكل فترة زمنية كمية البيانات المنقولة (MBytes) ومعدل النقل (Mbits/sec)، ثم ملخصًا نهائيًا.',
        'في هذا الموقع «واجهة توضيحية تحاكي تطبيق iperf3» — لا تُنفَّذ أي أوامر شبكة حقيقية، والأرقام ناتجة عن المحاكاة فقط.',
        'ملاحظة علمية: iperf3 يقيس معدل النقل ولا يقيس قوة الإشارة dBm؛ لقياس RSSI يلزم أداة أو نظام تشغيل يعرض مستوى الإشارة من كرت الشبكة.',
      ],
      usedCurrentValues: false,
      related: ['units', 'methodology', 'signal-strength'],
    }),
  },
  {
    id: 'math-model',
    title: 'النموذج الرياضي',
    question: 'اشرح لي النموذج الرياضي.',
    keywords: ['النموذج الرياضي', 'المعادله', 'معادله', 'المعادلات', 'النموذج', 'formula', 'كيف تحسب', 'الحساب', 'math model', 'خط الاساس'],
    answer: (ctx) => ({
      title: 'النموذج الرياضي الشفاف',
      paragraphs: [
        'نموذج معدل النقل: T_off(d) = max(8, 72 / (1 + 0.18·(d−1)^1.6)) بوحدة Mbit/s. ثم معامل التداخل I = clamp(0.50·e^(−r/2.5) + 0.20·e^(−s/2.5) + 0.30·e^(−p/1.5), 0, 1). وعند تشغيل الميكروويف: T_on = max(1, T_off·(1 − 0.72·I)).',
        'نموذج قوة الإشارة مستقل: RSSI_est(d) = RSSI_ref − 10·n·log10(d/d_ref) − Interference_loss، مع RSSI_ref = −32 dBm، n = 3، d_ref = 1 m، وخسارة تداخل = 6 dB × I عندما يكون الميكروويف ON.',
        `بالقيم الحالية: d = ${formatNumber(ctx.metrics.distance, 2)} m، r = ${formatNumber(ctx.metrics.geometry.r, 2)} m، s = ${formatNumber(ctx.metrics.geometry.s, 2)} m، p = ${formatNumber(ctx.metrics.geometry.p, 2)} m، I = ${formatNumber(ctx.metrics.interference, 3)}.`,
        `ينتج: خط الأساس ${formatNumber(ctx.metrics.baseline, 2)} Mbit/s، ومعدل النقل ${formatNumber(ctx.metrics.throughput, 2)} Mbit/s، وتقدير الإشارة ${formatNumber(ctx.metrics.signal.estimateDbm, 1)} dBm.`,
        'كل الأرقام (72، 0.18، 0.50، 0.20، 0.30، 0.72، 2.5، 1.5، n = 3، 6 dB) افتراضات تعليمية توضيحية وليست ثوابت تجريبية.',
      ],
      steps: [
        'احسب خط الأساس T_off من المسافة d.',
        'احسب المسافات r و s و p من إحداثيات الأجهزة.',
        'احسب معامل التداخل I ثم T_on إن كان الميكروويف يعمل.',
        'احسب تقدير الإشارة من معادلة dBm المستقلة.',
      ],
      usedCurrentValues: true,
      related: ['throughput', 'signal-strength', 'limits'],
    }),
  },
  {
    id: 'methodology',
    title: 'المنهجية التجريبية',
    question: 'كيف أطبّق هذه التجربة عمليًا؟',
    keywords: ['المنهجيه', 'منهجيه', 'طريقه العمليه', 'كيف اطبق', 'خطوات التجربه', 'تجربه حقيقيه', 'methodology', 'القياس الحقيقي', 'ماذا افعل'],
    answer: () => ({
      title: 'المنهجية المقترحة لتجربة حقيقية',
      paragraphs: [
        'الموقع يحاكي التجربة، لكن يمكن تنفيذها فعليًا في بيئة هادئة وبضوابط واضحة. الخطوات الأساسية أدناه، وتفصيلها الكامل في قسم «المنهجية».',
        'الأمان أولًا: لا تفتح فرن الميكروويف ولا تعبث بتدريعه، ولا تشغّله فارغًا؛ استخدم كوب ماء للاستخدام الطبيعي فقط.',
        'تحتاج أيضًا إلى جهازين: خادم يشغّل iperf3 -s ولابتوب يشغّل iperf3 -c، مع تثبيت النطاق على 2.4 GHz والقناة ومدة الاختبار.',
      ],
      steps: [
        'ثبّت الراوتر واللابتوب على ارتفاع واحد وسجّل إعدادات الشبكة.',
        'ثبّت النطاق على 2.4 GHz واختر قناة محددة.',
        'قِس عند مسافات 1، 2، ... 10 m بعلامات أرضية.',
        'سجّل قياسات iperf3 والميكروويف OFF ثم ON في المواضع الأربعة.',
        'كرر كل قياس 3 مرات على الأقل واحسب المتوسط.',
        'قارن ON مع OFF واحسب نسبة الانخفاض ثم وثّق الظروف.',
      ],
      usedCurrentValues: false,
      related: ['controlled-variables', 'iperf3', 'published-research'],
    }),
  },
  {
    id: 'published-research',
    title: 'الأبحاث المنشورة',
    question: 'ماذا قالت الأبحاث المنشورة؟',
    keywords: ['الابحاث', 'ابحاث', 'الدراسات', 'دراسه', 'المراجع', 'published', 'بحث منشور', 'الدليل', 'الادله', 'سابقه'],
    answer: () => ({
      title: 'ما تقوله الأبحاث المنشورة',
      paragraphs: publishedStudies.map(
        (study) => `${study.titleAr} (${study.authors}, ${study.year}): ${study.findings
          .map((finding) => `${finding.label}: ${finding.value}`)
          .join(' · ')}. تنبيه: ${study.caution}`,
      ),
      usedCurrentValues: false,
      related: ['limitations', 'research-question'],
    }),
  },
  {
    id: 'limitations',
    title: 'القيود العلمية',
    question: 'ما هي القيود العلمية للمحاكاة؟',
    keywords: ['القيود', 'قيود', 'المحدوديه', 'محدوديه', 'الاخطاء', 'مصادر الخطا', 'limitations', 'دقه', 'هل هذا حقيقي', 'اثبات', 'مشكله'],
    answer: () => ({
      title: 'القيود العلمية',
      paragraphs: [
        'هذه محاكاة تعليمية بمعاملات افتراضية، وليست قياسًا حقيقيًا ولا إثباتًا لفرضية.',
        'النموذج لا يمثل الجدران والانعكاسات ولا التداخل من شبكات الجيران ولا خصائص الفرن الحقيقية أو تسرب التدريع.',
        'قوة الإشارة التقديرية dBm محسوبة من نموذج مستقل ولا تُقرأ من كرت الشبكة.',
        'نتائج الدراسات المنشورة اتجاهية ولا تُنقل أرقامها مباشرة إلى هذه التجربة؛ تحقق دائمًا بقياسات فعلية متكررة.',
      ],
      usedCurrentValues: false,
      related: ['published-research', 'rssi', 'methodology'],
    }),
  },
  {
    id: 'heatmap',
    title: 'خريطة التداخل الحرارية',
    question: 'كيف أقرأ خريطة التداخل؟',
    keywords: ['الخريطه', 'خريطه', 'الهيت ماب', 'الحراريه', 'heatmap', 'الالوان', 'الوان', 'المجال', 'خريطه التداخل', 'legend'],
    answer: () => ({
      title: 'خريطة التداخل التوضيحية',
      paragraphs: [
        'الخريطة تعرض قيمة معامل التداخل التعليمي في كل نقطة من أرضية المختبر، محسوبة من نفس دالة النموذج الرياضي، وليس من قياس للمجال الكهرومغناطيسي.',
        'كلما اقتربت النقطة من الميكروويف أو من مسار الإشارة بين الراوتر واللابتوب زادت الشدة. عند موضع اللابتوب تساوي القيمة المعروضة معامل التداخل I المستخدم في المحاكاة.',
        'إذا كان الميكروويف OFF تكون الشدة صفرًا في النموذج. جرّب سحب الأجهزة في الخريطة ولاحظ تغيّر التوزيع.',
        'خريطة توضيحية مبنية على النموذج الرياضي، وليست قياسًا فعليًا للمجال الكهرومغناطيسي.',
      ],
      usedCurrentValues: false,
      related: ['math-model', 'microwave-interference'],
    }),
  },
  {
    id: 'current-experiment',
    title: 'إعدادات التجربة الحالية',
    question: 'ما هي إعدادات التجربة الحالية؟',
    keywords: ['الاعدادات الحاليه', 'الوضع الحالي', 'القيمه الحاليه', 'الان', 'الحالي', 'ما هي الاعدادات', 'شروط التجربه', 'current'],
    answer: (ctx) => ({
      title: 'قراءة الإعدادات الحالية',
      paragraphs: [
        `المسافة الحالية: ${formatNumber(ctx.metrics.distance, 1)} m · الميكروويف: ${ctx.config.microwaveOn ? 'ON (يعمل)' : 'OFF (متوقف)'} · الموضع: ${ctx.positionLabel} · مدة الاختبار: ${ctx.config.duration} s · الحالة: ${STATUS_TEXT[ctx.status]}.`,
        `معدل النقل المتوقع من النموذج: ${formatNumber(ctx.metrics.throughput, 2)} Mbit/s · خط الأساس (OFF): ${formatNumber(ctx.metrics.baseline, 2)} Mbit/s · معامل التداخل I: ${formatNumber(ctx.metrics.interference, 3)}.`,
        `قوة الإشارة التقديرية: ${formatNumber(ctx.liveSignal, 1)} dBm (تقدير من النموذج التعليمي، ليست قراءة فعلية من كرت الشبكة).`,
      ],
      usedCurrentValues: true,
      related: ['math-model', 'signal-strength', 'throughput'],
    }),
  },
  {
    id: 'about',
    title: 'عن المساعد العلمي',
    question: 'من أنت؟ وكيف تعمل؟',
    keywords: ['من انت', 'كيف تعمل', 'ما هذا المساعد', 'المساعد', 'مساعد', 'مساعده', 'ذكاء اصطناعي', 'ai', 'chatgpt', 'هل انت روبوت'],
    answer: () => ({
      title: 'عن المساعد العلمي للمشروع',
      paragraphs: [
        'أنا «المساعد العلمي للمشروع»: مساعد تعليمي محلي يعمل داخل الموقع.',
        ASSISTANT_DISCLOSURE,
        'أستطيع شرح سؤال البحث والمتغيرات والواي فاي و2.4 GHz والموجات الكهرومغناطيسية والتداخل والتخميد وdBm وMbit/s وMBytes وiperf3 والنموذج الرياضي والمنهجية والأبحاث المنشورة والقيود العلمية.',
      ],
      usedCurrentValues: false,
      related: ['research-question', 'math-model', 'about'],
    }),
  },
]

export const SUGGESTED_QUESTIONS: string[] = [
  'ما هو سؤال البحث؟',
  'ما الفرق بين Mbit/s و MBytes؟',
  'كيف يؤثر الميكروويف على الواي فاي؟',
  'ما معنى تردد 2.4 GHz؟',
  'ما هي قوة إشارة Wi-Fi بوحدة dBm؟',
  'اشرح لي النموذج الرياضي.',
  'كيف أطبّق هذه التجربة عمليًا؟',
  'ما هي القيود العلمية للمحاكاة؟',
  'كيف أقرأ خريطة التداخل؟',
  'ما هي إعدادات التجربة الحالية؟',
]

export function findTopic(id: string): AssistantTopic | undefined {
  return TOPICS.find((topic) => topic.id === id)
}

export function matchTopic(question: string): { topic: AssistantTopic; score: number } | null {
  const normalized = normalizeArabic(question)
  if (!normalized) return null
  let best: { topic: AssistantTopic; score: number } | null = null

  for (const topic of TOPICS) {
    let score = 0
    if (normalizeArabic(topic.question) === normalized) {
      score += 100
    }
    for (const rawKeyword of topic.keywords) {
      const keyword = normalizeArabic(rawKeyword)
      if (!keyword) continue
      if (normalized.includes(keyword)) {
        // Longer, more specific matches outweigh short generic words.
        score += 2 + keyword.length
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { topic, score }
    }
  }
  return best
}

export function answerQuestion(rawQuestion: string, ctx: AssistantContext): AssistantReply {
  const question = rawQuestion.trim()
  const matched = matchTopic(question)

  if (!matched) {
    return {
      topicId: 'fallback',
      title: 'لم أجد شرحًا مطابقًا لسؤالك',
      paragraphs: [
        'أنا مساعد تعليمي محلي يعتمد على شروح مُعدّة مسبقًا ومطابقة كلمات مفتاحية، ولذلك قد لا أفهم كل صياغة.',
        'جرّب إعادة صياغة السؤال بكلمات مثل: سؤال البحث، المتغير المستقل، المتغير التابع، dBm، Mbit/s، MBytes، iperf3، التداخل، التخميد، النموذج الرياضي، المنهجية، القيود.',
      ],
      related: ['research-question', 'math-model', 'units'],
      usedCurrentValues: false,
    }
  }

  const reply = matched.topic.answer(ctx)
  return {
    topicId: matched.topic.id,
    title: reply.title,
    paragraphs: reply.paragraphs,
    steps: reply.steps,
    related: reply.related ?? [],
    usedCurrentValues: reply.usedCurrentValues,
  }
}
