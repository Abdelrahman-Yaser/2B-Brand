'use client';
import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import Link from 'next/link';
import { productsApi } from '../../lib/api';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(() => {
      setLoading(true);
      productsApi.getAll({ search: query, limit: 8 })
        .then((res) => setResults(res.data.products || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <SeoHead title="بحث المنتجات | LUXE" description="ابحث عن كوتشي، تيشرتات، وبناطيل رجالي وحريمي في متجر LUXE." url="/search" noindex={true} />
    <main className="min-h-screen bg-cream-50 pt-28 pb-16">
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-10">
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-3">Search</p>
          <h1 className="font-display text-3xl text-dark-800">ابحث عن منتج</h1>
        </div>

        {/* Search input */}
        <div className="relative mb-8">
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-beige-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="كوتشي، تيشرت، بنطلون..."
            className="w-full border border-cream-300 bg-cream-100 pr-12 pl-10 py-4 text-sm focus:outline-none focus:border-gold-400 transition-colors"
          />
          {query && (
            <button onClick={() => setQuery('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-beige-400 hover:text-dark-700">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Results */}
        {loading && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-cream-200 animate-pulse" />
            ))}
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-beige-500 mb-4 tracking-wide">{results.length} نتيجة</p>
            {results.map((p) => (
              <Link key={p.id} href={`/products/${p.id}`}
                className="flex items-center gap-4 p-4 bg-cream-100 hover:bg-cream-200 border border-cream-200 transition-colors group">
                <div className="w-14 h-14 bg-cream-200 flex-shrink-0 overflow-hidden">
                  {p.images?.[0] && (
                    <img src={p.images[0]} alt={p.nameAr} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-dark-800 group-hover:text-gold-600 transition-colors truncate">
                    {p.nameAr}
                  </p>
                  <p className="text-xs text-beige-500 mt-0.5">{p.nameEn}</p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className="font-bold text-dark-700">
                    {(p.salePrice || p.price).toLocaleString()} ج.م
                  </p>
                  {p.salePrice && (
                    <p className="text-xs text-beige-400 line-through">{p.price.toLocaleString()} ج.م</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && query && results.length === 0 && (
          <div className="text-center py-16 text-beige-500">
            <Search size={40} className="mx-auto mb-4 text-cream-300" />
            <p className="text-lg">مفيش نتايج لـ "{query}"</p>
            <p className="text-sm mt-2">جرب كلمة تانية</p>
          </div>
        )}

        {!query && (
          <div className="text-center py-16 text-beige-400">
            <p className="text-sm tracking-widest">ابدأ الكتابة للبحث</p>
          </div>
        )}
      </div>
    </main>
  );
}