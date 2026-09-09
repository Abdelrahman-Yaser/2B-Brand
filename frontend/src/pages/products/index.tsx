import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Filter, X } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import ProductCard from '../../components/product/ProductCard';
import { productsApi } from '../../axios/api'; // تم إلغاء الكومنت

// تم حذف استيراد ملف الـ JSON المؤقت

const typeLabels: Record<string, string> = {
  tshirt: 'تيشرتات',
  pants: 'بناطيل وشراويل',
  hoodie: 'هودي',
  socks: 'شرابات',
  sneakers: 'كوتشي',
};

const genderLabels: Record<string, string> = {
  men: 'رجالي',
  women: 'حريمي',
  unisex: 'للجنسين',
};

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const type = typeof router.query.type === 'string' ? router.query.type : '';
  const gender = typeof router.query.gender === 'string' ? router.query.gender : '';

  const [filters, setFilters] = useState({
    type, gender,
    minPrice: '', maxPrice: '',
    search: '',
  });
  
  useEffect(() => {
    if (!router.isReady) return;
    setFilters(f => ({ ...f, type, gender }));
  }, [type, gender, router.isReady]);
useEffect(() => {
    // نتأكد إن الـ router جاهز وفيه الـ query
    if (!router.isReady) return;

    setLoading(true);

    // نجمع الـ params مباشرة من الـ router.query والـ filters الحالية
    const params = {
      page: page,
      limit: 12,
      ...(router.query.type && { type: router.query.type }),
      ...(router.query.gender && { gender: router.query.gender }),
      ...(filters.search && { search: filters.search }),
      ...(filters.minPrice && { minPrice: filters.minPrice }),
      ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    };

    productsApi.getAll(params)
      .then((res) => {
        // تأكد من شكل الراجع من الـ API عندك (سواء res.data.products أو res.data مباشرة)
        setProducts(res.data.products || res.data || []);
        setTotal(res.data.total || (res.data.products ? res.data.products.length : 0));
        setTotalPages(res.data.totalPages || 1);
      })
      .catch((err) => {
        console.error('Error fetching products:', err);
      })
      .finally(() => {
        setLoading(false);
      });

  }, [router.isReady, router.query, filters.search, filters.minPrice, filters.maxPrice, page]);

  const pageTitle = filters.gender && filters.type
    ? `${genderLabels[filters.gender] || ''} - ${typeLabels[filters.type]}`
    : filters.gender ? genderLabels[filters.gender] || ''
    : filters.type ? typeLabels[filters.type]
    : 'كل المنتجات';

  return (
    <>
      <SeoHead
        title={`${pageTitle} | Fashion Store`}
        description={`تسوق ${pageTitle} من متجر 2B. أجود الماركات في الهودي، البناطيل، التيشرتات والشرابات. توصيل سريع لمصر.`}
        url={`/products${filters.gender ? `?gender=${filters.gender}` : filters.type ? `?type=${filters.type}` : ''}`}
      />
    <main className="min-h-screen bg-cream-50 pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="border-b border-cream-200 pb-6 mb-8">
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">2B Store</p>
          <div className="flex items-end justify-between">
            <h1 className="font-display text-3xl text-dark-800">{pageTitle}</h1>
            <p className="text-beige-500 text-sm">{total} منتج</p>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters sidebar */}
          <aside className={`${showFilters ? 'block' : 'hidden'} md:block w-56 flex-shrink-0`}>
            <div className="sticky top-28 space-y-6">
              <div>
                <h3 className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">النوع</h3>
                {/* تم تحديث الأنواع لتشمل التمريقات والمنتجات الجديدة */}
                {['', 'hoodie', 'pants', 'tshirt', 'socks', 'sneakers'].map((t) => (
                  <label key={t} className="flex items-center gap-2 py-1.5 cursor-pointer group">
                    <input type="radio" name="type" checked={filters.type === t}
                      onChange={() => { setFilters(f => ({ ...f, type: t })); setPage(1); }}
                      className="accent-gold-500" />
                    <span className="text-sm text-dark-700 group-hover:text-gold-500 transition-colors">
                      {t ? typeLabels[t] : 'الكل'}
                    </span>
                  </label>
                ))}
              </div>

              <div className="gold-divider" />

              <div>
                <h3 className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">الجنس</h3>
                {['', 'men', 'women', 'unisex'].map((g) => (
                  <label key={g} className="flex items-center gap-2 py-1.5 cursor-pointer group">
                    <input type="radio" name="gender" checked={filters.gender === g}
                      onChange={() => { setFilters(f => ({ ...f, gender: g })); setPage(1); }}
                      className="accent-gold-500" />
                    <span className="text-sm text-dark-700 group-hover:text-gold-500 transition-colors">
                      {g ? genderLabels[g] : 'الكل'}
                    </span>
                  </label>
                ))}
              </div>

              <div className="gold-divider" />

              <div>
                <h3 className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">السعر (ج.م)</h3>
                <div className="flex gap-2">
                  <input type="number" placeholder="من" value={filters.minPrice}
                    onChange={(e) => { setFilters(f => ({ ...f, minPrice: e.target.value })); setPage(1); }}
                    className="w-full border border-cream-300 bg-cream-50 px-2 py-1.5 text-sm" />
                  <input type="number" placeholder="إلى" value={filters.maxPrice}
                    onChange={(e) => { setFilters(f => ({ ...f, maxPrice: e.target.value })); setPage(1); }}
                    className="w-full border border-cream-300 bg-cream-50 px-2 py-1.5 text-sm" />
                </div>
              </div>
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1">
            {/* Search + filter toggle */}
            <div className="flex gap-3 mb-6">
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                value={filters.search}
                onChange={(e) => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1); }}
                className="flex-1 border border-cream-300 bg-cream-50 px-4 py-2.5 text-sm focus:outline-none focus:border-gold-400"
              />
              <button onClick={() => setShowFilters(!showFilters)}
                className="md:hidden border border-cream-300 px-4 py-2.5 flex items-center gap-2 text-sm text-dark-700">
                <Filter size={16} /> فلتر
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-cream-200 animate-pulse aspect-[3/4]" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 text-beige-500">
                <p className="text-lg mb-2">مفيش منتجات</p>
                <p className="text-sm">جرب فلتر تاني</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {products.map((p: any) => <ProductCard key={p.id} product={p} />)}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-12">
                    {[...Array(totalPages)].map((_, i) => (
                      <button key={i} onClick={() => setPage(i + 1)}
                        className={`w-8 h-8 text-sm border transition-colors ${
                          page === i + 1
                            ? 'bg-dark-800 border-dark-800 text-cream-100'
                            : 'border-cream-300 text-dark-700 hover:border-gold-500'
                        }`}>
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
    </>
  );
}