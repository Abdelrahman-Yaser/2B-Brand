"use client"; // مهم جداً لأنك تستخدم useState و useEffect

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, 
  Shirt, 
  ShoppingBag, 
  Truck, 
  ShieldCheck, 
  RefreshCw, 
  Headphones 
} from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import { productsApi } from '../axios/api';
import SeoHead from '../components/seo/SeoHead';
import { buildOrganizationSchema, buildWebsiteSchema } from '../lib/seo';
import homePageStyles from '../assets/logo.jpeg';
import hoodies from '../assets/icons/hoodies.svg'
import socks from '../assets/icons/socks.svg'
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

  const categories = [
              { name: 'hoodies', icon:hoodies },
              { name: 'Hoodies', icon: socks }, // Replace with specific icons if needed
              { name: 'Pants', icon: <Shirt size={32} strokeWidth={1.5} /> },
              { name: 'Jackets', icon: <Shirt size={32} strokeWidth={1.5} /> },
              { name: 'Accessories', icon: <ShoppingBag size={32} strokeWidth={1.5} /> },
            ]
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
        <section className="relative h-[80vh] min-h-[600px] flex items-center bg-[#111]">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <Image 
              src={homePageStyles} 
              alt="2B Hero Background" 
              fill 
              priority 
              className="object-cover object-right opacity-80" 
            />
            {/* Gradient to make text readable on the left */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
            <div className="max-w-2xl">
              <p className="text-[#C8A97E] text-sm tracking-[0.2em] uppercase mb-4 font-semibold">
                New Collection
              </p>
              <h1 className="font-brand font-black text-5xl md:text-7xl text-white leading-[1.1] tracking-tight mb-4">
                SEAL YOUR STYLE <br />
                WEAR <span className="text-[#C8A97E]">2B</span>
              </h1>
              <p className="text-gray-300 text-lg md:text-xl mb-10">
                Premium clothes for every moment
              </p>

              <div className="flex flex-wrap gap-4">
                <Link 
                  href="/products" 
                  className="bg-[#C8A97E] hover:bg-[#b09268] text-black font-bold py-4 px-8 rounded transition-colors text-sm tracking-wider"
                >
                  SHOP NOW
                </Link>
                <Link 
                  href="/collections" 
                  className="border border-white hover:bg-white hover:text-black text-white font-bold py-4 px-8 rounded transition-colors text-sm tracking-wider"
                >
                  BROWSE COLLECTION
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Categories Section */}

<section className="py-16 max-w-7xl mx-auto px-6">
  <div className="flex flex-wrap justify-center md:justify-between items-center gap-8">
    {categories.map((cat) => (
      <Link
        href={`/category/${cat.name.toLowerCase()}`}
        key={cat.name}
        className="group flex flex-col items-center gap-4"
      >
        <div className="w-24 h-24 rounded-full bg-[#F5F5F5] group-hover:bg-[#EBEBEB] flex items-center justify-center transition-colors">
          <Image
            src={cat.icon}
            alt={cat.name}
            width={40}
            height={40}
            className="object-contain"
          />
        </div>

        <span className="text-sm font-semibold text-black">
          {cat.name}
        </span>
      </Link>
    ))}
  </div>
</section>
        {/* 3. Banners Section */}
        <section className="pb-16 max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#F4EFEA] rounded-xl p-10 flex flex-col justify-center min-h-[200px] relative overflow-hidden">
              <div className="relative z-10 max-w-[60%]">
                <ShieldCheck className="mb-4 text-[#8C7355]" />
                <h3 className="text-xl font-bold mb-2">HIGH QUALITY</h3>
                <p className="text-sm text-gray-700">Premium materials built to last.</p>
              </div>
            </div>
            <div className="bg-[#EBEBEB] rounded-xl p-10 flex flex-col justify-center min-h-[200px] relative overflow-hidden">
              <div className="relative z-10 max-w-[60%]">
                <Shirt className="mb-4 text-[#555]" />
                <h3 className="text-xl font-bold mb-2">COMFORT FIRST</h3>
                <p className="text-sm text-gray-700">Designed for comfort in every move.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. New Arrivals / Featured Products */}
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

        {/* 5. Best Sellers (Reusing Featured data for demo) */}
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

          {/* Using featured products again just to fill the grid like the mockup */}
          {!loading && !error && featured.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.slice(0, 4).reverse().map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* 6. Features Strip */}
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