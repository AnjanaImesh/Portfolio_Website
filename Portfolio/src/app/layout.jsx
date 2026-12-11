import React from 'react'
import { Inter_Tight, Geist, Geist_Mono, Newsreader } from 'next/font/google'
import PortfolioShell from '../components/layout/PortfolioShell.jsx'

import '../styles/design-tokens.css'
import '../styles/editorial.css'
import '../styles/motion.css'

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-inter-tight',
  display: 'swap',
})

const geist = Geist({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-geist',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-geist-mono',
  display: 'swap',
})

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL('https://anjanai.site'),
  title: {
    default: 'Anjana Imesh - Software Engineer × Visual Creative',
    template: '%s | Anjana Imesh',
  },
  description:
    'Interactive 3D portfolio of Anjana Imesh - Associate Software Engineer and Photographer based in Sri Lanka. Engineering resilient systems and framing human stories.',
  authors: [{ name: 'Anjana Imesh' }],
  openGraph: {
    type: 'website',
    url: 'https://anjanai.site',
    title: 'Anjana Imesh - Associate Software Engineer × Photographer',
    description: 'I build systems. I frame stories. Interactive 3D engineering & visual portfolio.',
    siteName: 'Anjana Imesh',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anjana Imesh - Associate Software Engineer × Photographer',
    description: 'I build systems. I frame stories. Engineering architecture & visual storytelling.',
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22><rect width=%2232%22 height=%2232%22 fill=%22%230B0B0C%22/><text x=%2216%22 y=%2222%22 text-anchor=%22middle%22 font-family=%22system-ui,-apple-system,sans-serif%22 font-weight=%22800%22 font-size=%2215%22 fill=%22%23FAFAF8%22 letter-spacing=%22-0.5%22>AI</text></svg>",
  },
}

const themeInitScript = `
  (function() {
    try {
      var stored = localStorage.getItem('theme');
      var t = (stored === 'light' || stored === 'dark') ? stored : 'dark';
      document.documentElement.setAttribute('data-theme', t);
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  })();
`

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${interTight.variable} ${geist.variable} ${geistMono.variable} ${newsreader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <PortfolioShell>{children}</PortfolioShell>
      </body>
    </html>
  )
}
