"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  Truck, 
  ShieldCheck, 
  RefreshCw, 
  Headphones 
} from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import { productsApi } from '../axios/api';
import SeoHead from '../components/seo/SeoHead';
import { buildOrganizationSchema, buildWebsiteSchema } from '../lib/seo';

// Assets

import HeroSection from '@/components/Hero/Hero';
import CategoriesBanners from '@/components/Categories & Banners/Categories&Banners';

export default function HomePage() {
  const [featured, setFeatured] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    productsApi.getFeatured()
      .then((res) => setFeatured(res.data))
      .catch((err) => {
        console.error('Failed to fetch featured products:', err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);



  return (
    <>
      <SeoHead
        title="2B STORE | Premium Clothes"
        description="Shop the latest t-shirts, hoodies, pants, and more at 2B Store. Premium quality and comfort for every moment."
        url="/"
        schemaJson={[buildOrganizationSchema(), buildWebsiteSchema()]}
      />
      <main className="min-h-screen bg-white">

        {/* 1. Hero Section */}
{/* Hero Section - Responsive (Mobile, Tablet, Desktop) */}
<HeroSection/>

        {/* 2. Categories & Banners Section */}
<CategoriesBanners/>

        {/* 3. New Arrivals / Featured Products */}
        <section className="py-12 bg-white max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-brand font-black text-2xl text-black">NEW ARRIVALS</h2>
            <Link
              href="/products"
              className="group flex items-center gap-2 text-sm font-semibold text-black hover:text-[#C8A97E] transition-colors uppercase"
            >
              VIEW ALL
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 animate-pulse aspect-[3/4] rounded-lg" />
              ))}
            </div>
          ) : error ? (
            <p className="text-center text-red-500 py-12">
              Failed to load products. Please try again.
            </p>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="text-center text-black/50 py-12">No products available.</p>
          )}
        </section>

        {/* 4. Best Sellers */}
        <section className="py-12 bg-white max-w-7xl mx-auto px-6 border-t border-gray-100">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-brand font-black text-2xl text-black">BEST SELLERS</h2>
            <Link
              href="/best-sellers"
              className="group flex items-center gap-2 text-sm font-semibold text-black hover:text-[#C8A97E] transition-colors uppercase"
            >
              VIEW ALL
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>

          {!loading && !error && featured.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.slice(0, 4).reverse().map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
           <div className="flex items-end justify-between mb-8">
            <h2 className="font-brand font-black text-2xl text-black">NEW ARRIVALS</h2>
            <Link
              href="/products"
              className="group flex items-center gap-2 text-sm font-semibold text-black hover:text-[#C8A97E] transition-colors uppercase"
            >
              VIEW ALL
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 animate-pulse aspect-[3/4] rounded-lg" />
              ))}
            </div>
          ) : error ? (
            <p className="text-center text-red-500 py-12">
              Failed to load products. Please try again.
            </p>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <p className="text-center text-black/50 py-12">No products available.</p>
          )}
        </section>

        {/* 5. Features Strip */}
        <section className="bg-[#FAFAFA] py-12 border-t border-gray-200 mt-12">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex items-center gap-4">
              <Truck size={32} className="text-gray-700" strokeWidth={1.5} />
              <div>
                <h4 className="font-bold text-sm">FAST DELIVERY</h4>
                <p className="text-xs text-gray-500">2-4 Days</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ShieldCheck size={32} className="text-gray-700" strokeWidth={1.5} />
              <div>
                <h4 className="font-bold text-sm">SECURE PAYMENT</h4>
                <p className="text-xs text-gray-500">100% Secure</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <RefreshCw size={32} className="text-gray-700" strokeWidth={1.5} />
              <div>
                <h4 className="font-bold text-sm">EASY RETURNS</h4>
                <p className="text-xs text-gray-500">14 Days</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Headphones size={32} className="text-gray-700" strokeWidth={1.5} />
              <div>
                <h4 className="font-bold text-sm">24/7 SUPPORT</h4>
                <p className="text-xs text-gray-500">We're here for you</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <style jsx global>{`
        .font-brand {
          font-family: 'Inter', system-ui, sans-serif;
        }
      `}</style>
    </>
  );
}