import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';  
import { ShoppingBag, Heart, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { productsApi } from '../../axios/api';
import StarRating from '../../components/ui/StarRating';
import SeoHead from '../../components/seo/SeoHead';
import { buildProductSchema, buildBreadcrumbSchema, SITE_CONFIG } from '../../lib/seo';
import WishlistButton from '../../components/ui/WishlistButton';
import ProductReviews from '../../components/product/ProductReviews';
import { useCartStore } from '../../lib/store';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const { addItem } = useCartStore();

  // 💡 دالة الأمان لفصل المقاسات والألوان بناءً على المسافات أو الفواصل بدقة
  const safeParseArray = (data: any): string[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      return data.trim().split(/[\s,]+/).filter((item) => item && item.trim() !== '');
    }
    return [];
  };

  useEffect(() => {
    if (!id) return;
    productsApi.getOne(id as string)
      .then((res) => { 
        setProduct(res.data); 
        setLoading(false); 
      })
      .catch(() => setLoading(false));
  }, [id]);

  // تجهيز المصفوفات بأمان تام
  const parsedImages = product ? safeParseArray(product.images) : [];
  const parsedSizes = product ? safeParseArray(product.sizes) : [];
  const parsedColors = product ? safeParseArray(product.colors) : [];
const handleAddToCart = async () => {
    // 1. التأكد الحتمي من اختيار المقاس إذا كانت مصفوفة المقاسات موجودة
    if (parsedSizes.length > 0 && !selectedSize) {
      toast.error('من فضلك اختر المقاس أولاً');
      return;
    }

    // 2. التأكد الحتمي من اختيار اللون إذا كانت مصفوفة الألوان موجودة
    if (parsedColors.length > 0 && !selectedColor) {
      toast.error('من فضلك اختر اللون أولاً');
      return;
    }

    try {
  console.log("Data to send:", { 
  productId: product.id, 
  name: product.nameAr, 
  size: selectedSize, 
  color: selectedColor // ضفنا اللون هنا عشان يطبع قدامك
});
      // إرسال البيانات الخاصة بالمنتج الحالي حصراً
      await addItem({
        productId: product.id,
        productNameAr: product.nameAr,
        productNameEn: product.nameEn,
        productImage: parsedImages[selectedImage] || parsedImages[0] || '',
        price: Number(product.salePrice) || Number(product.price),
        size: selectedSize,
        color: selectedColor,
        quantity: 1,
      });
      toast.success('اتضاف للسلة ✦');
    } catch (error) {
      toast.error('حصلت مشكلة أثناء الإضافة');
    }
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
        title={`${product.nameAr} | ${product.nameEn} — 2B`}
        description={product.descriptionAr || `اشتري ${product.nameAr} من متجر 2B. ${product.nameEn} — جودة عالية وسعر منافس.`}
        image={parsedImages[0]}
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
          <div className="flex items-center gap-2 text-xs text-beige-500 mb-8" dir="rtl">
            <Link href="/" className="hover:text-gold-500 transition-colors">الرئيسية</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-gold-500 transition-colors">المنتجات</Link>
            <span>/</span>
            <span className="text-dark-700">{product.nameAr}</span>
          </div>

          <div className="grid md:grid-cols-2 gap-12" dir="rtl">
            {/* Images */}
            <div className="space-y-3">
              <div className="aspect-square bg-cream-100 overflow-hidden">
                <img src={parsedImages[selectedImage] || ''}
                  alt={product.nameAr} className="w-full h-full object-cover" />
              </div>
              {parsedImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {parsedImages.map((img: string, i: number) => (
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
                {product.gender === 'men' ? 'رجالي' : product.gender === 'women' ? ' ' : 'للجنسين'}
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
                  {(Number(product.salePrice) || Number(product.price)).toLocaleString()} ج.م
                </span>
                {product.salePrice && (
                  <span className="text-beige-400 text-lg line-through">{Number(product.price).toLocaleString()} ج.م</span>
                )}
              </div>

              <div className="gold-divider mb-8" />

              {/* Sizes */}
              {parsedSizes.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">
                    المقاس {selectedSize && <span className="text-gold-500">— {selectedSize}</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {parsedSizes.map((size: string) => (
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
{/* Colors */}
              {parsedColors.length > 0 && (
                <div className="mb-8">
                  <p className="text-xs tracking-widest uppercase text-dark-700 mb-3 font-medium">
                    اللون {selectedColor && <span className="text-gold-500">— {selectedColor}</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {parsedColors.map((color: string) => {
                      const isHex = color.startsWith('#');
                      return (
                        <button key={color} onClick={() => setSelectedColor(color)}
                          title={color}
                          className={`px-3 py-2 text-xs border transition-all flex items-center gap-1.5 ${
                            selectedColor === color ? 'border-gold-500 bg-dark-800 text-cream-100' : 'border-cream-300 text-dark-700 bg-white'
                          }`}>
                          {isHex && <span className="w-3 h-3 rounded-full border border-cream-300 inline-block" style={{ backgroundColor: color }} />}
                          {color}
                        </button>
                      );
                    })}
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
        <div className="max-w-6xl mx-auto px-6 mt-16">
          <ProductReviews productId={product.id} />
        </div>
      </main>
    </>
  );
}