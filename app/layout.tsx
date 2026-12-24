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

const title = 'عبدالرحمن هشام | مختبر فيزياء تفاعلي لدراسة تداخل الموجات والواي فاي'
const description =
  'مشروع بحث فيزياء تفاعلي يدرس العلاقة بين المسافة ومعدل نقل البيانات في شبكات Wi-Fi بتردد 2.4 GHz وتأثير تداخل أفران الميكروويف.'

export const metadata: Metadata = {
  metadataBase: new URL('https://physics-simulation-abdulrahman-hisham.pages.dev'),
  title: {
    default: title,
    template: '%s | عبدالرحمن هشام',
  },
  description,
  authors: [{ name: 'Abd Al-Rahman Hisham' }, { name: 'عبدالرحمن هشام' }],
  creator: 'Abd Al-Rahman Hisham',
  keywords: [
    'فيزياء',
    'واي فاي',
    '2.4 GHz',
    'تداخل كهرومغناطيسي',
    'ميكروويف',
    'معدل نقل البيانات',
    'بحث علمي',
    'Abd Al-Rahman Hisham',
  ],
  alternates: { canonical: '/' },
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
    siteName: 'مختبر فيزياء تفاعلي — عبدالرحمن هشام',
    title,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f2ea' },
    { media: '(prefers-color-scheme: dark)', color: '#081426' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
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
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
