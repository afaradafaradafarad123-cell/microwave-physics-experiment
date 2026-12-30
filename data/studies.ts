export interface PublishedStudy {
  id: string
  title: string
  titleAr: string
  authors: string
  venue: string
  year: string
  url: string
  focus: string
  findings: { label: string; value: string }[]
  conditions: string[]
  caution: string
  metric: string
  verified: boolean
}

export const publishedStudies: PublishedStudy[] = [
  {
    id: 'study-a',
    title: 'Ambient Interference Effects in Wi-Fi Networks',
    titleAr: 'تأثيرات التداخل المحيط في شبكات Wi‑Fi',
    authors: 'Mahanti, Carlsson, Williamson, and Arlitt',
    venue: 'Networking 2010',
    year: '2010',
    url: 'https://cs.uwaterloo.ca/~brecht/courses/856/readings/interference/Interference-Aniket-Networking2010.pdf',
    focus: 'قياس تأثير الأجهزة المحيطة العاملة في نطاق 2.4 GHz على شبكات الواي فاي.',
    findings: [
      { label: 'الأجهزة المدروسة', value: 'ستة أجهزة تعمل في نطاق 2.4 GHz' },
      { label: 'أشد المصادر إزعاجًا', value: 'كانت أفران الميكروويف من أكثر مصادر التداخل ضررًا' },
      { label: 'النتيجة الحرجة', value: 'قد ينخفض معدل نقل البيانات إلى الصفر عند المسافة القريبة' },
      { label: 'نسبة الانخفاض المُبلَّغ عنها', value: 'نحو 25% انخفاض عند مسافة 25 مترًا ضمن سياق التجربة الموصوف' },
      { label: 'حركة الصوت (Voice)', value: 'نحو 75% انخفاض عند المسافة القريبة، ويتناقص بشدة مع زيادة المسافة' },
      { label: 'حركة الفيديو (Video)', value: 'تعطّل شديد عند القرب، ونحو 10% فقط انخفاض في المعدل عند المسافات الأبعد' },
    ],
    conditions: [
      'ستة أجهزة 2.4 GHz في بيئة قياس مضبوطة.',
      'نسبة 25% مرتبطة بمسافة 25 مترًا داخل السياق التجريبي الموصوف في الورقة، وليست قيمة عامة.',
    ],
    caution: 'لا يصح نقل نسبة الانخفاض (25% عند 25 م) إلى تجربة أخرى دون تكرار القياس بنفس الظروف.',
    metric: 'Mbit/s (معدل نقل البيانات)',
    verified: true,
  },
  {
    id: 'study-b',
    title: 'Dueling with Microwave Ovens',
    titleAr: 'مواجهة أفران الميكروويف',
    authors: 'Wi-Fi Planet / Wireless-Nets',
    venue: 'مقال تجريبي منشور على Wi-Fi Planet',
    year: 'غير محدد في المقتطف المتاح',
    url: 'https://wi-fiplanet.com/dueling-with-microwave-ovens/',
    focus: 'قياس معدل وصول الحزم (packets per second) أثناء تشغيل فرن ميكروويف قرب نقطة وصول 2.4 GHz.',
    findings: [
      { label: 'الميكروويف OFF', value: '667 حزمة/ثانية (packets per second)' },
      { label: 'الميكروويف ON — 1 ft', value: '90 حزمة/ثانية' },
      { label: 'الميكروويف ON — 8 ft', value: '178 حزمة/ثانية' },
      { label: 'الميكروويف ON — 20 ft', value: '260 حزمة/ثانية' },
      { label: 'نسبة الانخفاض عند 1 ft', value: 'أكثر من 85% (من 667 إلى 90 حزمة/ثانية)' },
      {
        label: 'مسح القنوات 1–11 (حزمة/ثانية)',
        value: '660، 658، 655، 651، 643، 574، 434، 258، 178، 191، 210 — الأسوأ على القنوات 8–11',
      },
    ],
    conditions: [
      'نقطة وصول Cisco Aironet 350 بقدرة 100 mW.',
      'فرن ميكروويف GoldStar بقدرة 1200 W.',
      'تردد التشغيل 2450 MHz.',
      'القناة 9 كانت أسوأ حالة مُبلَّغ عنها، كما أشار المقال إلى نتائج تعتمد على القناة.',
    ],
    caution:
      'هذه الأرقام بوحدة packets per second وليست Mbit/s، ولا يجوز تحويلها أو مقارنتها مباشرة بمعدلات النقل في هذه المحاكاة.',
    metric: 'packets per second (pps) — وليست Mbit/s',
    verified: true,
  },
  {
    id: 'study-c',
    title: 'Impact of Interference on Wireless Networks',
    titleAr: 'تأثير التداخل على الشبكات اللاسلكية',
    authors: 'Peter S. Manohar',
    venue: 'California State Science Fair, 2010',
    year: '2010',
    url: 'http://csef.usc.edu/History/2010/Projects/J2217.pdf',
    focus: 'مقارنة أثر الفرن التقليدي والميكروويف والجدران على سرعة النقل في شبكة لاسلكية.',
    findings: [
      { label: 'عدد القياسات', value: '216 قياسًا' },
      { label: 'الفرن التقليدي', value: 'لم يُظهر أي تأثير في التجربة المُبلَّغ عنها' },
      { label: 'أثر الميكروويف', value: 'تغيّر معدل النقل من 54 إلى 24 Mb/s' },
      { label: 'أثر ثلاثة جدران', value: 'تغيّر معدل النقل من 54 إلى 11 Mb/s' },
    ],
    conditions: [
      'قياسات أجريت في مشروع علمي مدرسي عام 2010.',
      'القيم المذكورة بوحدة Mb/s كما وردت في المصدر.',
    ],
    caution: 'النتائج مرتبطة بإعداد ذلك المشروع، ولا تُعد ثوابت قياسية لكل الشبكات.',
    metric: 'Mb/s (كما ورد في المصدر)',
    verified: true,
  },
]

export interface SourceReference {
  id: string
  title: string
  titleAr: string
  authors: string
  details: string
  url: string
  note: string
  kind: 'study' | 'reference' | 'tool' | 'safety'
}

export const references: SourceReference[] = [
  {
    id: 'ref-a',
    title: 'Ambient Interference Effects in Wi-Fi Networks',
    titleAr: 'الأدلة العلمية — الدراسة A',
    authors: 'Mahanti, Carlsson, Williamson, and Arlitt',
    details: 'Networking 2010',
    url: 'https://cs.uwaterloo.ca/~brecht/courses/856/readings/interference/Interference-Aniket-Networking2010.pdf',
    note: 'ورقة مؤتمر محكّمة عن التداخل المحيط في شبكات 2.4 GHz.',
    kind: 'study',
  },
  {
    id: 'ref-b',
    title: 'Dueling with Microwave Ovens',
    titleAr: 'الأدلة العلمية — الدراسة B',
    authors: 'Wi-Fi Planet / Wireless-Nets',
    details: 'مقال تجريبي — أرقام بوحدة packets per second',
    url: 'https://wi-fiplanet.com/dueling-with-microwave-ovens/',
    note: 'شروط تجربة: Cisco Aironet 350، 100 mW، فرن GoldStar 1200 W، 2450 MHz، القناة 9.',
    kind: 'study',
  },
  {
    id: 'ref-c',
    title: 'Impact of Interference on Wireless Networks',
    titleAr: 'الأدلة العلمية — الدراسة C',
    authors: 'Peter S. Manohar',
    details: 'California State Science Fair, 2010',
    url: 'http://csef.usc.edu/History/2010/Projects/J2217.pdf',
    note: '216 قياسًا؛ مقارنة بين الميكروويف والفرن التقليدي والجدران.',
    kind: 'study',
  },
  {
    id: 'ref-nassar',
    title: 'Stochastic Modeling of Microwave Oven Interference in WLANs',
    titleAr: 'نمذجة احتمالية لتداخل أفران الميكروويف في الشبكات المحلية اللاسلكية',
    authors: 'Nassar, Lin, and Evans',
    details: 'IEEE ICC 2011',
    url: 'http://users.ece.utexas.edu/~bevans/papers/2011/microwave/WiFiInterferenceICC2011Paper.pdf',
    note: 'نموذج احتمالي لطبيعة انبعاثات الميكروويف المتقطعة داخل نطاق 2.4 GHz.',
    kind: 'study',
  },
  {
    id: 'ref-fda',
    title: 'Microwave Ovens — Radiation-Emitting Products',
    titleAr: 'مرجع السلامة — إدارة الغذاء والدواء الأمريكية (FDA)',
    authors: 'U.S. Food and Drug Administration',
    details: 'Microwave Ovens',
    url: 'https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens',
    note: 'يوضح أن أفران الميكروويف تعمل قرب 2.45 GHz وأن التصميم والتدريع مهمان للسلامة.',
    kind: 'safety',
  },
  {
    id: 'ref-iperf',
    title: 'iperf3 — Invoking iperf3',
    titleAr: 'مرجع الأداة — ESnet iperf3 documentation',
    authors: 'ESnet',
    details: 'iperf3 Documentation',
    url: 'https://software.es.net/iperf/invoking.html',
    note: 'التوثيق الرسمي للأداة التي تحاكي واجهتها التوضيحية في هذا الموقع.',
    kind: 'tool',
  },
]

export const LIMITATIONS: { title: string; body: string }[] = [
  {
    title: 'المعاملات تعليمية وليست ثوابت تجريبية',
    body: 'القيم 0.85 و0.35 و72 و0.18 و0.98 وثوابت المسافات 1.6 و0.9 معايرة اتجاهيًا على نتائج منشورة (Mahanti وWi-Fi Planet وManohar) لتوضيح الاتجاه العام، وليست قياسات حقيقية.',
  },
  {
    title: 'خصائص الفرن الحقيقي تتغيّر',
    body: 'درجة التدريع، وتسريب الباب، والتصنيع، والقدرة، وحالة الفرن تؤثر في كمية الإشعاع المتسربة؛ لذلك لا يمكن تعميم نتيجة محاكاة واحدة على كل الأفران.',
  },
  {
    title: 'الانتشار الحقيقي ليس خطًّا مستقيمًا',
    body: 'النموذج يستخدم مسافات هندسية فقط، بينما الواقع يتضمن انعكاسات من الجدران، وتعدد مسارات، وتشويشًا من شبكات مجاورة، وتوجيه هوائي.',
  },
  {
    title: 'غياب التشتت الزمني لانبعاثات الميكروويف',
    body: 'الميكروويف يصدر طاقة على شكل نبضات دورية، بينما يتعامل النموذج مع التداخل كمعامل ثابت؛ الدراسات مثل Nassar وآخرين تصف هذا السلوك باحتمالات زمنية.',
  },
  {
    title: 'الضجيج العشوائي (±6%) ليس قياسًا',
    body: 'التذبذب في واجهة iperf3 التوضيحية مجرد محاكاة بصرية للضجيج؛ لا يمثل ضجيجًا إحصائيًا مقاسًا ولا أخطاء جهاز حقيقيًا.',
  },
  {
    title: 'التهيئة ثابتة افتراضيًا',
    body: 'قناة واحدة قدرها 2.4 GHz وتهيئة راوتر واحدة؛ تغيير القناة أو عرض النطاق أو عدد الأجهزة المتصلة قد يغيّر النتائج.',
  },
  {
    title: 'السلامة والتركيب',
    body: 'أي قياس حقيقي يجب أن يقتصر على تشغيل الفرن استخدامًا طبيعيًا دون فتحه أو العبث بتدريعه؛ لأن التداخل الملاحظ يعتمد على التسريب غير المتعمد.',
  },
]

export const ASSUMPTIONS: string[] = [
  'المسافات تُقاس بالمتر في مستوى أفقي واحد، والراوتر عند نقطة الأصل (0, 0) واللابتوب على المسافة d على المحور الأفقي.',
  'معدل النقل اللاسلكي عند إيقاف الميكروويف يتبع منحنى تناقصيًا ناعمًا T_off(d).',
  'معامل التداخل I دالة أسية متناقصة في ثلاث مسافات: r (الفرن–اللابتوب)، s (الفرن–الراوتر)، p (أقصر مسافة من الفرن إلى القطعة المستقيمة بين الجهازين).',
  'المعاملان 0.85 (لأقرب مسافة min(r, s)) و0.35 (للمسافة إلى المسار p) يعكسان افتراضًا تعليميًا بأن القرب من أي من الجهازين أو من مسار الإشارة يرفع التداخل تدريجيًا.',
  'استجابة معدل النقل للتداخل خطية تقريبيًا: T_on = T_off · (1 − 0.98·I).',
  'الصوت/الحرارة/الأجهزة الأخرى غير مشمولة، والهواء وسط الانتشار.',
]
