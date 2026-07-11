import SeoHead from '../components/seo/SeoHead';
import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <SeoHead title="الصفحة غير موجودة | LUXE" noindex={true} />
    <main className="min-h-screen bg-cream-50 flex items-center justify-center">
      <div className="text-center px-6">
        <p className="font-display text-8xl text-cream-200 font-bold">404</p>
        <div className="gold-divider my-6 max-w-xs mx-auto" />
        <h1 className="font-display text-2xl text-dark-800 mb-3">الصفحة مش موجودة</h1>
        <p className="text-beige-500 text-sm mb-8">يبدو إن الصفحة دي اتشالت أو الرابط غلط</p>
        <Link href="/" className="btn-luxury">
          رجوع للرئيسية
        </Link>
      </div>
    </main>
    </>
  );
}