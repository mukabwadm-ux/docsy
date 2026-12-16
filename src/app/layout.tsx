import type { Metadata, Viewport } from 'next'
import { Playfair_Display, Lora } from 'next/font/google'
import './globals.css'

/**
 * Playfair Display for headlines, labels, prices and buttons — the
 * high-contrast serif of a book jacket. 500 is the headline weight; 600 and 700
 * hold up at the small tracked-capital sizes of eyebrows and buttons. Italic is
 * for the single emphasised word in the hero. Every extra cut is another file
 * on the critical path, and the hero's LCP element is text, so keep this short.
 */
const display = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

/** Lora for body copy. Regular and one heavier cut for lead paragraphs. */
const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-lora',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Docsy — Ebooks, templates and guides you can use today',
    template: '%s · Docsy',
  },
  description:
    'Practical digital products — ebooks, templates, guides and design assets. Buy once, download instantly, use forever.',
  openGraph: {
    type: 'website',
    siteName: 'Docsy',
    locale: 'en_US',
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#F7F0E2',
  width: 'device-width',
  initialScale: 1,
}

/**
 * Fonts and document shell only. The storefront chrome lives in the
 * (storefront) group — the admin panel has its own shell and must not inherit
 * the public header and footer.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${lora.variable}`}>
      <head>
        {/*
          Applies the visitor's currency before first paint.

          Inline and synchronous on purpose: prices are server-rendered in both
          currencies and CSS hides one, so this attribute has to exist before the
          browser paints or a KES visitor sees dollars for a frame. The cookie is
          set at the edge by middleware from the request's country.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )docsy_currency=([^;]*)/);var c=m?decodeURIComponent(m[1]):'USD';if(c==='KES'){document.documentElement.setAttribute('data-currency','KES')}}catch(e){}})()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
