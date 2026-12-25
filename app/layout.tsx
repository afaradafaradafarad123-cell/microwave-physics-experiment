import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Amiri, IBM_Plex_Sans_Arabic } from 'next/font/google'
import './globals.css'
import 'katex/dist/katex.min.css'

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
})

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
})

const title = 'MICROWAVE LAB — عبد الرحمن هشام | Abd Al-Rahman Hisham — مختبر الميكروويف والواي فاي'
const description =
  'MICROWAVE LAB — مختبر فيزياء تفاعلي من إعداد عبد الرحمن هشام (Abd Al-Rahman Hisham) يدرس كيف تؤثر المسافة بين الراوتر والكمبيوتر المحمول على معدل تدفق البيانات في شبكة 2.4 جيجاهرتز أثناء إيقاف وتشغيل فرن الميكروويف، بمحاكاة ثلاثية الأبعاد وقياسات منشورة موثقة. MICROWAVE LAB — Interactive Electromagnetic Research Laboratory by Abd Al-Rahman Hisham, on microwave oven interference with 2.4 GHz Wi-Fi throughput.'

export const metadata: Metadata = {
  metadataBase: new URL('https://physics-simulation-abdulrahman-hisham.pages.dev'),
  title: {
    default: title,
    template: '%s | عبد الرحمن هشام — Abd Al-Rahman Hisham',
  },
  description,
  authors: [{ name: 'Abd Al-Rahman Hisham' }, { name: 'عبد الرحمن هشام' }],
  creator: 'Abd Al-Rahman Hisham',
  keywords: [
    'MICROWAVE LAB', 'Interactive Electromagnetic Research Laboratory',
    'عبد الرحمن هشام', 'Abd Al-Rahman Hisham', 'Abdulrahman Hisham',
    'تأثير الميكروويف على الواي فاي', 'microwave oven Wi-Fi interference',
    'المسافة بين الراوتر واللابتوب', 'router laptop distance throughput',
    'معدل تدفق البيانات', 'data throughput Mbit/s', 'iperf3',
    'شبكة 2.4 جيجاهرتز', '2.4 GHz Wi-Fi', 'تداخل كهرومغناطيسي',
    'بحث فيزياء', 'physics research project', 'البكالوريا المصرية',
    'محاكاة فيزياء تفاعلية', 'interactive physics simulation',
  ],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  category: 'education',
  verification: {
    google: [
      'x-ihEcHIincKNKN0ZkWkn2a4gsnaW6pBQltNiOTsm-Q',
      'ATJr1csrgHBOy-e1F-QhCgNYLxf3smfYYGppvVwAOCg',
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: '/',
    siteName: 'MICROWAVE LAB — مختبر الميكروويف والواي فاي — عبد الرحمن هشام | Abd Al-Rahman Hisham',
    title,
    description,
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'MICROWAVE LAB — Interactive Electromagnetic Research Laboratory — Abd Al-Rahman Hisham — عبد الرحمن هشام',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og-image.jpg'],
  },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f2ea' },
    { media: '(prefers-color-scheme: dark)', color: '#04101f' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'MICROWAVE LAB — مختبر الميكروويف والواي فاي — عبد الرحمن هشام', alternateName: ['MICROWAVE LAB — Interactive Electromagnetic Research Laboratory', 'Microwave and Wi-Fi Lab — Abd Al-Rahman Hisham'], url: 'https://physics-simulation-abdulrahman-hisham.pages.dev/', inLanguage: 'ar', author: { '@type': 'Person', name: 'Abd Al-Rahman Hisham', alternateName: 'عبد الرحمن هشام' }, publisher: { '@type': 'Person', name: 'Abd Al-Rahman Hisham', alternateName: 'عبد الرحمن هشام' }, image: 'https://physics-simulation-abdulrahman-hisham.pages.dev/og-image.jpg' },
    { '@type': 'LearningResource', name: title, description, url: 'https://physics-simulation-abdulrahman-hisham.pages.dev/', inLanguage: ['ar', 'en'], educationalLevel: 'Secondary school', learningResourceType: 'Interactive simulation', author: { '@type': 'Person', name: 'Abd Al-Rahman Hisham', alternateName: 'عبد الرحمن هشام' }, about: ['Microwave oven interference', '2.4 GHz Wi-Fi throughput', 'iperf3'] },
  ],
}

const themeBootScript = `(function(){try{var s=localStorage.getItem('wifi-lab:theme');var d=s?s==='dark':true;document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark');}})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`dark ${amiri.variable} ${plexArabic.variable} bg-background`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
