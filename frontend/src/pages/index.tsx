import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import { productsApi } from '../assest/api';
import SeoHead from '../components/seo/SeoHead';
import { buildOrganizationSchema, buildWebsiteSchema } from '../lib/seo';
import heroImg1 from '../assest/2b.jpg';
import heroImg2 from '../assest/2b1.jpg';
import heroImg3 from '../assest/2b2.jpg';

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
      <main className="min-h-screen bg-white">
        {/* Hero */}
        <section className="relative min-h-screen flex flex-col items-center justify-center text-white overflow-hidden">
          {/* Photo slideshow background */}
          <div className="absolute inset-0 bg-[#EDEAE4]">
            <div className="hero-bg hero-bg1 absolute inset-0">
              <Image src={heroImg1} alt="" fill priority sizes="100vw" className="object-cover" />
            </div>
            <div className="hero-bg hero-bg2 absolute inset-0">
              <Image src={heroImg2} alt="" fill sizes="100vw" className="object-cover" />
            </div>
            <div className="hero-bg hero-bg3 absolute inset-0">
              <Image src={heroImg3} alt="" fill sizes="100vw" className="object-cover" />
            </div>
            {/* Soft veil — keeps the photos calm and readable without going dark */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/5 to-black/25" />
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <p className="hero-text-shadow text-white/80 text-[11px] tracking-[0.5em] uppercase mb-8">
              كولكشن ٢٠٢٥
            </p>

            <h1 className="hero-text-shadow font-brand font-black text-[22vw] md:text-[13rem] leading-[0.8] tracking-tight">
              2B
            </h1>

            <div className="hero-swap relative h-10 md:h-14 mt-6 flex items-center  justify-center">
              <span className="hero-line hero-line1 hero-text-shadow font-brand font-extrabold text-2xl md:text-4xl tracking-wide">
                OR NOT 2B
              </span>
              <span className="hero-line hero-line2 hero-text-shadow font-brand font-extrabold text-2xl md:text-4xl tracking-wide text-[#FF4B2B]">
                JUST 2B      OR NOT To BE
              </span>
            </div>

            <p className="hero-text-shadow text-white/85 text-sm md:text-base tracking-wide mt-10 mb-12">
              كوتشي · تيشرتات · بناطيل — رجالي وحريمي
            </p>

            <div className="flex gap-10">
              <Link
                href="/products?gender=men"
                className="hero-text-shadow group text-sm tracking-[0.2em] uppercase pb-1 border-b border-white/50 hover:border-[#FF4B2B] transition-colors"
              >
                رجالي
              </Link>
              <Link
                href="/products?gender=women"
                className="hero-text-shadow group text-sm tracking-[0.2em] uppercase pb-1 border-b border-white/50 hover:border-[#FF4B2B] transition-colors"
              >
                حريمي
              </Link>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/70 z-10">
            <span className="hero-text-shadow text-[10px] tracking-[0.3em]">SCROLL</span>
            <div className="w-px h-8 bg-white/50" />
          </div>
        </section>

        {/* Categories */}
        {/* <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-12">
              <p className="text-black/40 text-[11px] tracking-[0.4em] uppercase mb-2">Shop</p>
              <h2 className="font-brand font-black text-4xl text-black">تسوق حسب الفئة</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-black/10">
              {[
                { title: 'كوتشي رجالي', sub: 'MEN SNEAKERS', href: '/products?gender=men&type=sneakers' },
                { title: 'كوتشي حريمي', sub: 'WOMEN SNEAKERS', href: '/products?gender=women&type=sneakers' },
                { title: 'تيشرتات', sub: 'T-SHIRTS', href: '/products?type=tshirt' },
                { title: 'بناطيل رجالي', sub: 'MEN PANTS', href: '/products?gender=men&type=pants' },
                { title: 'بناطيل حريمي', sub: 'WOMEN PANTS', href: '/products?gender=women&type=pants' },
                { title: 'كل المنتجات', sub: 'ALL PRODUCTS', href: '/products' },
              ].map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="group relative bg-white hover:bg-black p-10 flex flex-col justify-between min-h-[180px] transition-colors duration-300"
                >
                  <span className="text-[11px] tracking-[0.3em] text-black/40 group-hover:text-white/40 transition-colors duration-300">
                    {cat.sub}
                  </span>
                  <div className="flex items-end justify-between">
                    <h3 className="font-brand font-bold text-xl text-black group-hover:text-white transition-colors duration-300">
                      {cat.title}
                    </h3>
                    <ArrowLeft
                      size={18}
                      className="text-black/30 group-hover:text-[#FF4B2B] group-hover:-translate-x-1 transition-all duration-300"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section> */}

        {/* Featured Products */}
        <section className="py-24 bg-[#F7F7F7]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-black/40 text-[11px] tracking-[0.4em] uppercase mb-2">Featured</p>
                <h2 className="font-brand font-black text-4xl text-black">منتجات مميزة</h2>
              </div>
              <Link
                href="/products"
                className="group flex items-center gap-2 text-sm text-black hover:text-[#FF4B2B] transition-colors tracking-widest uppercase"
              >
                عرض الكل
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform duration-300" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-black/5 animate-pulse aspect-[3/4]" />
                ))}
              </div>
            ) : featured.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {featured.map((p: any) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <div className="text-center py-16 text-black/40">
                <p>ابدأ بإضافة منتجات من لوحة التحكم</p>
              </div>
            )}
          </div>
        </section>

        {/* Strip */}
        <section className="bg-black py-8">
          <p className="text-center text-white/60 text-xs tracking-[0.3em] uppercase">
            جودة عالية · توصيل سريع · إرجاع مجاني خلال ١٤ يوم
          </p>
        </section>
      </main>

      <style jsx global>{`
        .font-brand {
          font-family: 'Cairo', system-ui, sans-serif;
        }

        .hero-swap {
          min-width: 260px;
        }

        .hero-text-shadow {
          text-shadow: 0 2px 24px rgba(0, 0, 0, 0.35), 0 1px 4px rgba(0, 0, 0, 0.25);
        }

        .hero-bg {
          opacity: 0;
          animation: heroBgFade 12s ease-in-out infinite;
        }

        .hero-bg img {
          transform: scale(1.02);
        }

        .hero-bg1 { animation-delay: 0s; }
        .hero-bg2 { animation-delay: 4s; }
        .hero-bg3 { animation-delay: 8s; }

        @keyframes heroBgFade {
          0%   { opacity: 0; }
          4%   { opacity: 1; }
          30%  { opacity: 1; }
          38%  { opacity: 0; }
          100% { opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-bg { animation: none; opacity: 0; }
          .hero-bg1 { opacity: 1; }
        }

        .hero-line {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
        }

        .hero-line1 {
          animation: heroLine1 3.4s ease-out 0.6s 1 both;
        }

        .hero-line2 {
          animation: heroLine2 3.4s ease-out 0.6s 1 both;
        }

        @keyframes heroLine1 {
          0%   { opacity: 0; text-decoration: none; }
          15%  { opacity: 1; text-decoration: none; }
          45%  { opacity: 1; text-decoration: line-through; text-decoration-color: #FF4B2B; }
          62%  { opacity: 1; text-decoration: line-through; text-decoration-color: #FF4B2B; }
          78%  { opacity: 0; text-decoration: line-through; }
          100% { opacity: 0; text-decoration: line-through; }
        }

        @keyframes heroLine2 {
          0%   { opacity: 0; }
          70%  { opacity: 0; }
          90%  { opacity: 1; }
          100% { opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-line1 { animation: none; opacity: 0; }
          .hero-line2 { animation: none; opacity: 1; }
        }
      `}</style>
    </>
  );
}