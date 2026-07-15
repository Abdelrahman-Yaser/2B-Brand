import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import StarRating from '../ui/StarRating';
import WishlistButton from '../ui/WishlistButton';
import { useCartStore } from '../../lib/store';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  salePrice?: number;
  images: any; 
  sizes: any;
  colors: any;
  type: string;
  gender: string;
}

export default function ProductCard({ product }: { product: Product }) {
  const [hovered, setHovered] = useState(false);
  const { addItem } = useCartStore();

  // 💡 دالة سحرية لفك النصوص المدمجة وضمان تحويلها لـ Array حقيقية
  const safeParseArray = (data: any): string[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      // تفكيك النص سواء كان مفصولاً بمسافة أو بفاصلة، مع حذف الفراغات
      return data.trim().split(/[\s,]+/).filter((item) => item && item.trim() !== '');
    }
    return [];
  };

  const parsedImages = safeParseArray(product.images);
  const parsedSizes = safeParseArray(product.sizes);
  const parsedColors = safeParseArray(product.colors);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // منع انتشار الضغطة لتاق الـ Link

    const firstSize = parsedSizes[0];
    const firstColor = parsedColors[0];

    if (!firstSize || !firstColor) {
      toast('اختار المقاس واللون من صفحة المنتج', { icon: '👆' });
      return;
    }

    try {
      await addItem({
        productId: product.id,
        productNameAr: product.nameAr,
        productNameEn: product.nameEn,
        productImage: parsedImages[0] || '',
        price: Number(product.salePrice) || Number(product.price),
        size: firstSize,    // هيبعت المقاس كامل (مثل "41") مش أول حرف!
        color: firstColor,  // هيبعت اللون كامل (مثل "black")
        quantity: 1,
      });
      toast.success('اتضاف للسلة! ✦');
    } catch (error) {
      toast.error('حصلت مشكلة أثناء الإضافة');
    }
  };

  return (
    <div
      className="product-card group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 1️⃣ الحاوية الصورية برابط المنتج */}
      <div className="relative overflow-hidden bg-cream-100 aspect-[3/4]">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          {parsedImages[0] ? (
            <img
              src={hovered && parsedImages[1] ? parsedImages[1] : parsedImages[0]}
              alt={product.nameAr}
              className="w-full h-full object-cover transition-all duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-cream-200">
              <span className="text-beige-400 text-4xl">👗</span>
            </div>
          )}
        </Link>

        {/* Sale badge */}
        {product.salePrice && (
          <div className="absolute top-3 right-3 bg-dark-800 text-cream-100 text-[10px] px-2 py-1 tracking-widest pointer-events-none">
            SALE
          </div>
        )}

        {/* Wishlist button */}
        <div className="absolute top-3 left-3 w-8 h-8 bg-cream-50/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
          <WishlistButton productId={product.id} productName={product.nameAr} size="sm" />
        </div>

        {/* Quick add overlay */}
        <div className={`absolute bottom-0 left-0 right-0 bg-dark-800/90 transition-all duration-300 z-10 ${
          hovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
        }`}>
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full py-3 text-cream-100 text-xs tracking-widest uppercase flex items-center justify-center gap-2 hover:bg-gold-600 transition-colors cursor-pointer"
          >
            <ShoppingBag size={14} />
            أضف للسلة
          </button>
        </div>
      </div>

      {/* 2️⃣ تفاصيل المنتج برابط منفصل */}
      <Link href={`/products/${product.id}`} className="block p-3">
        <h3 className="text-sm font-medium text-dark-800 truncate">{product.nameAr}</h3>
        <p className="text-xs text-beige-500 truncate mt-0.5">{product.nameEn}</p>
        
        {(product as any).reviewCount > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <StarRating value={(product as any).avgRating || 0} size="sm" />
            <span className="text-[10px] text-beige-400">({(product as any).reviewCount})</span>
          </div>
        )}

        <div className="flex items-center gap-2 mt-2">
          {product.salePrice ? (
            <>
              <span className="text-gold-500 font-bold text-sm">{Number(product.salePrice).toLocaleString()} ج.م</span>
              <span className="text-beige-400 text-xs line-through">{Number(product.price).toLocaleString()} ج.م</span>
            </>
          ) : (
            <span className="text-dark-700 font-bold text-sm">{Number(product.price).toLocaleString()} ج.م</span>
          )}
        </div>

        {/* Color dots */}
        {parsedColors.length > 0 && (
          <div className="flex gap-1 mt-2">
            {parsedColors.slice(0, 4).map((color) => (
              <div key={color}
                title={color}
                className="w-3.5 h-3.5 rounded-full border border-cream-300"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        )}
      </Link>
    </div>
  );
}