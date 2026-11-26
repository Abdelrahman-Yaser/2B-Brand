
import { Html, Head, Main, NextScript } from 'next/document';


export default function Document() {
  return (
    <Html lang="ar" dir="rtl">
      <Head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />

        {/* PWA */}
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="application-name" content="2B" />
        <meta name="theme-color" content="#1A1410" />

        {/* iPhone / iOS */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black"
        />
        <meta name="apple-mobile-web-app-title" content="2B" />

        <link
          rel="apple-touch-icon"
          href="/apple-touch-icon.png"
          sizes="180x180"
        />

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-32x32.png"
          sizes="32x32"
        />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-16x16.png"
          sizes="16x16"
        />

        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&family=Almarai:wght@400;700&family=Space+Mono&display=swap"
          rel="stylesheet"
        />

        {/* Performance */}
        <link rel="dns-prefetch" href="//res.cloudinary.com" />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />

        {/* SEO defaults */}
        <meta name="author" content="2B Fashion Store" />
        <meta
          name="keywords"
          content="كوتشي, ملابس, تيشرت, بنطلون, رجالي, مصر, 2B, sneakers, fashion, Egypt"
        />

        <meta name="msapplication-TileColor" content="#D4A017" />

        {/* Verification */}
        {/* <meta name="google-site-verification" content="YOUR_CODE" /> */}
      </Head>

      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
