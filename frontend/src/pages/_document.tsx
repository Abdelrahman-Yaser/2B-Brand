import { Html, Head, Main, NextScript } from 'next/document';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://2B-store.com';

export default function Document() {
  return (
    <Html lang="ar" dir="rtl">
      <Head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />

        {/* Favicon */}
        <link rel="icon"             href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="icon" type="image/png" href="/favicon-32x32.png" sizes="32x32" />
        <link rel="icon" type="image/png" href="/favicon-16x16.png" sizes="16x16" />
        <link rel="manifest"         href="/site.webmanifest" />
        <meta name="theme-color"     content="#1A1410" />
        <meta name="msapplication-TileColor" content="#D4A017" />

        {/* Fonts — loaded via @import in globals.css to avoid triggering
            Next.js's Automatic Font Optimization (which fetches font
            metadata at build time and can crash with a corrupted JSON
            cache if the network hiccups). preconnect is kept for perf. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&family=Almarai:wght@400;700&family=Space+Mono&display=swap" rel="stylesheet" />
        {/* DNS prefetch for performance */}
        <link rel="dns-prefetch" href="//res.cloudinary.com" />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />

        {/* Default meta (overridden per-page by SeoHead) */}
        <meta name="author"       content=" Fashion Store" />
        <meta name="keywords"     content="كوتشي, ملابس, تيشرت, بنطلون, رجالي, حريمي, مصر, 2B, sneakers, fashion, Egypt" />
        <meta name="application-name" content=" Store" />

        {/* Verification tags (replace with your actual codes) */}
        {/* <meta name="google-site-verification" content="YOUR_CODE" /> */}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}