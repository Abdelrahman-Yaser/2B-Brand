 
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import { productsApi } from '../lib/api';
import SeoHead from '../components/seo/SeoHead';
import { buildOrganizationSchema, buildWebsiteSchema } from '../lib/seo';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsApi.getFeatured()
      .then((res) => setFeatured(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title=" | كوتشي وملابس رجالي وحريمي في مصر"
        description="تسوق أحدث كوتشي وتيشرتات وبناطيل رجالي وحريمي من متجر 2B. جودة عالية وأسعار منافسة مع توصيل سريع لكل مصر."
        url="/"
        schemaJson={[buildOrganizationSchema(), buildWebsiteSchema()]}
      />
    <main className="min-h-screen">
      {/* Hero Section */}
{/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white">
        {/* Background texture */}
        <div className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(212,160,23,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(212,184,122,0.04) 0%, transparent 50%)'
          }}
        />

        {/* Decorative lines */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        <div className="absolute left-1/4 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-dark-800/10 to-transparent" />
        <div className="absolute right-1/4 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-dark-800/10 to-transparent" />

        <div className="relative text-center px-6 max-w-4xl mx-auto">
          <p className="text-gold-600 text-xs tracking-[0.5em] uppercase mb-6 animate-fade-up">
            ✦ New Collection 2025 ✦
          </p>
          <h1 className="font-display text-6xl md:text-8xl text-dark-900 font-bold tracking-wider mb-6 animate-fade-up delay-100">
            2B
          </h1>
          <div className="gold-divider my-6 animate-fade-up delay-200" />
          <p className="text-dark-700 text-lg md:text-xl tracking-wide mb-4 animate-fade-up delay-200">
            ستايل راقي بأسعار تناسبك
          </p>
          <p className="text-beige-600 text-sm tracking-widest mb-10 animate-fade-up delay-300">
            كوتشي · تيشرتات · بناطيل — رجالي وحريمي
          </p>
          <div className="flex gap-4 justify-center flex-wrap animate-fade-up delay-400">
            <Link href="/products?gender=men" className="btn-luxury">
              رجالي
            </Link>
            <Link href="/products?gender=women" className="btn-outline text-dark-800 border-dark-800 hover:text-cream-50">
              حريمي
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-beige-500">
          <span className="text-xs tracking-widest">SCROLL</span>
          <div className="w-px h-8 bg-gradient-to-b from-beige-500 to-transparent animate-pulse" />
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-cream-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-3">Categories</p>
            <h2 className="font-display text-3xl text-dark-800">تسوق حسب الفئة</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { title: 'كوتشي رجالي', sub: 'Men Sneakers', href: '/products?gender=men&type=sneakers', emoji: '👟' },
              { title: 'كوتشي حريمي', sub: 'Women Sneakers', href: '/products?gender=women&type=sneakers', emoji: '👠' },
              { title: 'تيشرتات', sub: 'T-Shirts', href: '/products?type=tshirt', emoji: '👕' },
              { title: 'بناطيل رجالي', sub: 'Men Pants', href: '/products?gender=men&type=pants', emoji: '👖' },
              { title: 'بناطيل حريمي', sub: 'Women Pants', href: '/products?gender=women&type=pants', emoji: '🩱' },
              { title: 'كل المنتجات', sub: 'All Products', href: '/products', emoji: '✦' },
            ].map((cat) => (
              <Link key={cat.href} href={cat.href}
                className="group relative bg-cream-100 hover:bg-dark-800 border border-cream-200 p-8 flex flex-col items-center justify-center text-center transition-all duration-500 min-h-[160px]">
                <span className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                  {cat.emoji}
                </span>
                <h3 className="font-medium text-dark-800 group-hover:text-cream-100 transition-colors">{cat.title}</h3>
                <p className="text-xs text-beige-500 group-hover:text-cream-400 mt-1 tracking-widest transition-colors">
                  {cat.sub}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-cream-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-3">Featured</p>
              <h2 className="font-display text-3xl text-dark-800">منتجات مميزة</h2>
            </div>
            <Link href="/products" className="flex items-center gap-2 text-sm text-beige-600 hover:text-gold-500 transition-colors tracking-widest uppercase">
              عرض الكل <ArrowLeft size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-cream-200 animate-pulse aspect-[3/4] rounded" />
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-beige-500">
              <p>ابدأ بإضافة منتجات من لوحة التحكم</p>
            </div>
          )}
        </div>
      </section>

      {/* Brand strip */}
   {/* Brand strip */}
      <section className="bg-white py-16 border-t border-cream-200">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="font-display text-2xl text-gold-600 tracking-wider mb-4">
            ✦  ✦
          </p>
          <p className="text-beige-600 text-sm tracking-widest">
            جودة عالية · توصيل سريع · إرجاع مجاني خلال ١٤ يوم
          </p>
          <div className="gold-divider mt-8" />
        </div>
      </section>
    </main>
    </>
  );
}