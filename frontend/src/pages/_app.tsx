import type { AppProps } from 'next/app';
import { Toaster } from 'react-hot-toast';
// @ts-ignore: allow importing global css without type declarations
import '../styles/globals.css';
import Navbar from '../components/layout/Navbar';
import CartSidebar from '../components/cart/CartSidebar';
import Footer from '../components/layout/Footer';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Navbar />
      <CartSidebar />
      <Component {...pageProps} />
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
    </>
  );
}
