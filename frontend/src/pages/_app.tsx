import type { AppProps } from 'next/app';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { appWithTranslation } from 'next-i18next';
import { Toaster } from 'react-hot-toast';

// @ts-ignore: allow importing global css without type declarations
import '../styles/globals.css';
import Navbar from '../components/layout/Navbar';
import CartSidebar from '../components/cart/CartSidebar';
import Footer from '../components/layout/Footer';
import HeroSection from '@/components/Hero/Hero_2';
import CategoriesGrid from '@/components/CategoriesGrid/CategoriesGrid';

function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // تغيير اتجاه الصفحة ولغة الـ HTML بناءً على اللغة الحالية
  useEffect(() => {
    document.documentElement.dir = router.locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = router.locale || 'ar';
  }, [router.locale]);

  return (
    // تغليف التطبيق بـ div بيحدد الاتجاه
    <div dir={router.locale === 'ar' ? 'rtl' : 'ltr'}>
      <Navbar />
      <CartSidebar />
      <Component {...pageProps} />
      <CategoriesGrid /> 
      <HeroSection />
      <Footer />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#2C2420',
            color: '#FAF5E8',
            borderRadius: '0',
            fontSize: '14px',
            letterSpacing: '0.05em',
            fontFamily: 'Tajawal, sans-serif',
          },
        }}
      />
    </div>
  );
}

// تغليف الـ App كله بخاصية الترجمة
export default appWithTranslation(App);