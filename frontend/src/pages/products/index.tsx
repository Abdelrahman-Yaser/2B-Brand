import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Filter } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import ProductCard from '../../components/product/ProductCard';
import { productsApi } from '../../axios/api';

const typeLabels: Record<string, string> = {
  tshirt: 'تيشرتات',
  pants: 'بناطيل وشراويل',
  hoodie: 'هودي',
  socks: 'شرابات',

};

const genderLabels: Record<string, string> = {
  men: 'رجالي',
};

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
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
    if (!router.isReady) return;

    setLoading(true);

    const params = {
      page: page,
      limit: 12,
      ...(filters.type && { type: filters.type }),
      ...(filters.gender && { gender: filters.gender }),
      ...(filters.search && { search: filters.search }),
      ...(filters.minPrice && { minPrice: filters.minPrice }),
      ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    };

    productsApi.getAll(params)
      .then((res) => {
        const data = res.data;
        
        // 1. استخراج المنتجات بذكاء أياً كان المسمى القادم من الباك إند
        const fetchedProducts = data.products || data.items || data.data || (Array.isArray(data) ? data : []);
        
        // 2. استخراج بيانات الصفحات (غالباً NestJS يضعها داخل كائن meta)
        const meta = data.meta || data;
        const fetchedTotal = meta.totalItems || meta.total || meta.count || fetchedProducts.length;
        const fetchedTotalPages = meta.totalPages || meta.pageCount || 1;

        setProducts(fetchedProducts);
        setTotal(fetchedTotal);
        setTotalPages(fetchedTotalPages);
        
        console.log('📦 المنتجات اللي تم جلبها:', fetchedProducts);
      })
      .catch((err) => {
        console.error('❌ خطأ في جلب المنتجات:', err);
      })
      .finally(() => {
        setLoading(false);
      });

  }, [
    router.isReady, 
    page, 
    filters.type, 
    filters.gender, 
    filters.search, 
    filters.minPrice, 
    filters.maxPrice
  ]);

  const pageTitle = filters.gender && filters.type
    ? `${genderLabels[filters.gender] || ''} - ${typeLabels[filters.type]}`
    : filters.gender ? genderLabels[filters.gender] || ''
    : filters.type ? typeLabels[filters.type]
    : 'كل المنتجات';

  let productContent = <></>;
  if (loading) {
    productContent = (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {['skeleton-1', 'skeleton-2', 'skeleton-3', 'skeleton-4', 'skeleton-5', 'skeleton-6'].map((placeholder) => (
          <div key={placeholder} className="bg-cream-200 animate-pulse aspect-[3/4] rounded-lg" />
        ))}
      </div>
    );
  } else if (products.length === 0) {
    productContent = (
      <div className="text-center py-24 text-beige-500 bg-cream-50 rounded-xl border border-cream-200">
        <p className="text-lg mb-2 font-bold text-dark-800">لا توجد منتجات مطابقة</p>
        <p className="text-sm">حاول تغيير خيارات البحث أو الفلتر</p>
      </div>
    );
  } else {
    productContent = (
      <>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {products.map((p: any) => (
            // تم تنظيف طريقة تمرير الـ Props لتكون أكثر استقراراً
            <ProductCard key={p.id} {...p} />
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {new Array(totalPages).fill(null).map((_, i) => {
              const pageNumber = i + 1;
              return (
                <button key={pageNumber} onClick={() => setPage(pageNumber)}
                  className={`w-10 h-10 text-sm border font-bold rounded-md transition-all ${
                    page === pageNumber
                      ? 'bg-dark-900 border-dark-900 text-white shadow-md'
                      : 'border-cream-300 text-dark-700 hover:border-gold-500 hover:text-gold-600'
                  }`}>
                  {pageNumber}
                </button>
              );
            })}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <SeoHead
        title={`${pageTitle} | 2B Store`}
        description={`تسوق ${pageTitle} من متجر 2B. أجود الماركات في الهودي، البناطيل، التيشرتات والشرابات. توصيل سريع لمصر.`}
        url={`/products${filters.gender ? `?gender=${filters.gender}` : filters.type ? `?type=${filters.type}` : ''}`}
      />
    <main className="min-h-screen bg-[#f9f8f6] pt-28 pb-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        {/* Header */}
        <div className="border-b border-cream-200 pb-6 mb-8">
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2 font-bold">2B Collection</p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="text-3xl font-bold text-dark-900">{pageTitle}</h1>
            <p className="text-beige-500 text-sm font-medium bg-white px-3 py-1 rounded-full border border-cream-200">
              {total} منتج
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters sidebar */}
          <aside className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-56 flex-shrink-0 bg-white p-5 rounded-xl border border-cream-200 h-fit md:sticky md:top-28 shadow-sm`}>
            <div className="space-y-6">
              <div>
                <h3 className="text-xs tracking-widest uppercase text-dark-800 mb-3 font-bold flex items-center gap-2">
                  <Filter size={14} /> التصنيف
                </h3>
                {[ 'hoodie', 'pants', 'tshirt', 'socks'].map((t) => (
                  <label key={t} className="flex items-center gap-3 py-2 cursor-pointer group">
                    <input type="radio" name="type" checked={filters.type === t}
                      onChange={() => { setFilters(f => ({ ...f, type: t })); setPage(1); }}
                      className="w-4 h-4 accent-gold-500" />
                    <span className={`text-sm transition-colors ${filters.type === t ? 'text-gold-600 font-bold' : 'text-dark-600 group-hover:text-gold-500'}`}>
                      {t ? typeLabels[t] : 'الكل'}
                    </span>
                  </label>
                ))}
              </div>

              <div className="border-t border-cream-100" />

              <div>
                <h3 className="text-xs tracking-widest uppercase text-dark-800 mb-3 font-bold">القسم</h3>
                {['', 'men', 'women', 'unisex'].map((g) => (
                  <label key={g} className="flex items-center gap-3 py-2 cursor-pointer group">
                    <input type="radio" name="gender" checked={filters.gender === g}
                      onChange={() => { setFilters(f => ({ ...f, gender: g })); setPage(1); }}
                      className="w-4 h-4 accent-gold-500" />
                    <span className={`text-sm transition-colors ${filters.gender === g ? 'text-gold-600 font-bold' : 'text-dark-600 group-hover:text-gold-500'}`}>
                      {g ? genderLabels[g] : 'الكل'}
                    </span>
                  </label>
                ))}
              </div>

              <div className="border-t border-cream-100" />

              <div>
                <h3 className="text-xs tracking-widest uppercase text-dark-800 mb-3 font-bold">السعر (ج.م)</h3>
                <div className="flex gap-2">
                  <input type="number" placeholder="من" value={filters.minPrice}
                    onChange={(e) => { setFilters(f => ({ ...f, minPrice: e.target.value })); setPage(1); }}
                    className="w-full border border-cream-300 rounded-md bg-cream-50 px-3 py-2 text-sm focus:outline-none focus:border-gold-500 transition-colors" />
                  <input type="number" placeholder="إلى" value={filters.maxPrice}
                    onChange={(e) => { setFilters(f => ({ ...f, maxPrice: e.target.value })); setPage(1); }}
                    className="w-full border border-cream-300 rounded-md bg-cream-50 px-3 py-2 text-sm focus:outline-none focus:border-gold-500 transition-colors" />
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
                placeholder="ابحث باسم المنتج..."
                value={filters.search}
                onChange={(e) => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1); }}
                className="flex-1 border border-cream-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all shadow-sm"
              />
              <button onClick={() => setShowFilters(!showFilters)}
                className="md:hidden bg-white border border-cream-300 rounded-lg px-4 py-3 flex items-center gap-2 text-sm font-bold text-dark-800 hover:bg-cream-50 transition-colors shadow-sm">
                <Filter size={16} /> الفلاتر
              </button>
            </div>

            {productContent}
          </div>
        </div>
      </div>
    </main>
    </>
  );
}