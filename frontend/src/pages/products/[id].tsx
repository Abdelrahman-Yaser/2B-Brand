'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';  
import { ShoppingBag, Heart, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { productsApi } from '../../lib/api';
import StarRating from '../../components/ui/StarRating';
import SeoHead from '../../components/seo/SeoHead';
import { buildProductSchema, buildBreadcrumbSchema, SITE_CONFIG } from '../../lib/seo';
import WishlistButton from '../../components/ui/WishlistButton';
import ProductReviews from '../../components/product/ProductReviews';
import { useCartStore } from '../../lib/store';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query;   // ← بدل const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const { addItem } = useCartStore();

  useEffect(() => {
    if (!id) return;
    productsApi.getOne(id as string)
      .then((res) => { setProduct(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  // ... باقي الكود زي ما هو بالظبط من غير أي تغيير تاني

  const handleAddToCart = async () => {
    if (!selectedSize) { toast.error('اختار المقاس'); return; }
    if (!selectedColor) { toast.error('اختار الكولور'); return; }
    await addItem({
      productId: product.id,
      productNameAr: product.nameAr,
      productNameEn: product.nameEn,
      productImage: product.images?.[0] || '',
      price: product.salePrice || product.price,
      size: selectedSize,
      color: selectedColor,
      quantity: 1,
    });
    toast.success('اتضاف للسلة ✦');
  };

  if (loading) return (
    <main className="min-h-screen bg-cream-50 pt-28 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
    </main>
  );

  if (!product) return (
    <main className="min-h-screen bg-cream-50 pt-28 text-center py-20">
      <p className="text-beige-500">المنتج مش موجود</p>
      <Link href="/products" className="btn-luxury mt-4 inline-block">رجوع</Link>
    </main>
  );

  const productUrl = `/products/${product.id}`;
  const schemas = [
    buildProductSchema(product, `${SITE_CONFIG.url}${productUrl}`),
    buildBreadcrumbSchema([
      { name: 'الرئيسية', url: SITE_CONFIG.url },
      { name: 'المنتجات', url: `${SITE_CONFIG.url}/products` },
      { name: product.nameAr, url: `${SITE_CONFIG.url}${productUrl}` },
    ]),
  ];

  return (
    <>
      <SeoHead
        title={`${product.nameAr} | ${product.nameEn} — LUXE`}
        description={product.descriptionAr || `اشتري ${product.nameAr} من متجر LUXE. ${product.nameEn} — جودة عالية وسعر منافس.`}
        image={product.images?.[0]}
        url={productUrl}
        type="product"
        product={{
          price: product.salePrice || product.price,
          currency: 'EGP',
          availability: product.stock > 0 ? 'in stock' : 'out of stock',
          condition: 'new',
        }}
        schemaJson={schemas}
      />
    <main className="min-h-screen bg-cream-50 pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-beige-500 mb-8">
          <Link href="/" className="hover:text-gold-500 transition-colors">الرئيسية</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-gold-500 transition-colors">المنتجات</Link>
          <span>/</span>
          <span className="text-dark-700">{product.nameAr}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square bg-cream-100 overflow-hidden">
              <img src={product.images?.[selectedImage] || ''}
                alt={product.nameAr} className="w-full h-full object-cover" />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img: string, i: number) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 flex-shrink-0 overflow-hidden border-2 transition-colors ${
                      selectedImage === i ? 'border-gold-500' : 'border-transparent'
                    }`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="py-4">
            <p className="text-gold-500 text-xs tracking-widest uppercase mb-2">
              {product.type === 'sneakers' ? 'كوتشي' : product.type === 'tshirt' ? 'تيشرت' : 'بنطلون'}
              {' · '}
              {product.gender === 'men' ? 'رجالي' : product.gender === 'women' ? 'حريمي' : 'للجنسين'}
            </p>
            <h1 className="font-display text-3xl text-dark-800 mb-1">{product.nameAr}</h1>
            <p className="text-beige-500 text-sm tracking-wide mb-3">{product.nameEn}</p>
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <StarRating value={product.avgRating} size="sm" />
              <span className="text-xs text-beige-500">({product.reviewCount} تقييم)</span>
            </div>
          )}

            <div className="flex items-baseline gap-3 mb-8">
              <span className="font-display text-3xl text-dark-800">
                {(product.salePrice || product.price).toLocaleString()} ج.م
              </span>
              {product.salePrice && (
                <span className="text-beige-400 text-lg line-through">{product.price.toLocaleString()} ج.م</span>
              )}
            </div>

            <div className="gold-divider mb-8" />

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">
                  المقاس {selectedSize && <span className="text-gold-500">— {selectedSize}</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size: string) => (
                    <button key={size} onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] h-10 px-3 text-sm border transition-all ${
                        selectedSize === size
                          ? 'bg-dark-800 border-dark-800 text-cream-100'
                          : 'border-cream-300 text-dark-700 hover:border-gold-400'
                      }`}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-8">
                <p className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">
                  اللون {selectedColor && <span className="text-gold-500">— {selectedColor}</span>}
                </p>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color: string) => (
                    <button key={color} onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === color ? 'border-gold-500 scale-110' : 'border-cream-300'
                      }`}
                      style={{ backgroundColor: color }} />
                  ))}
                </div>
              </div>
            )}

            {/* Add to cart + Wishlist */}
            <div className="flex gap-3 items-stretch">
              <button onClick={handleAddToCart}
                className="btn-luxury flex-1 flex items-center justify-center gap-3">
                <ShoppingBag size={18} />
                أضف للسلة
              </button>
              <div className="flex-shrink-0">
                <WishlistButton productId={product.id} productName={product.nameAr} variant="pill" />
              </div>
            </div>

            {/* Description */}
            {product.descriptionAr && (
              <div className="mt-8 pt-8 border-t border-cream-200">
                <h3 className="text-xs tracking-widest uppercase text-dark-700 mb-3">تفاصيل المنتج</h3>
                <p className="text-sm text-beige-600 leading-relaxed">{product.descriptionAr}</p>
              </div>
            )}

            {/* Stock */}
            <p className={`text-xs mt-4 tracking-wide ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `✓ متوفر (${product.stock} قطعة)` : '✗ نفد المخزون'}
            </p>
          </div>
        </div>
      </div>

      {/* Reviews section */}
      <div className="max-w-6xl mx-auto px-6">
        <ProductReviews productId={product.id} />
      </div>
    </main>
    </>
  );
}