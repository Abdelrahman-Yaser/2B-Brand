'use client';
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
  images: string[];
  sizes: string[];
  colors: string[];
  type: string;
  gender: string;
}

export default function ProductCard({ product }: { product: Product }) {
  const [hovered, setHovered] = useState(false);
  const { addItem } = useCartStore();

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.sizes?.length || !product.colors?.length) {
      toast('اختار المقاس والكولور من صفحة المنتج', { icon: '👆' });
      return;
    }
    await addItem({
      productId: product.id,
      productNameAr: product.nameAr,
      productNameEn: product.nameEn,
      productImage: product.images?.[0] || '',
      price: product.salePrice || product.price,
      size: product.sizes[0],
      color: product.colors[0],
      quantity: 1,
    });
    toast.success('اتضاف للسلة! ✦');
  };

  return (
    <div
      className="product-card group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link href={`/products/${product.id}`}>
        {/* Image container */}
        <div className="relative overflow-hidden bg-cream-100 aspect-[3/4]">
          {product.images?.[0] ? (
            <img
              src={hovered && product.images[1] ? product.images[1] : product.images[0]}
              alt={product.nameAr}
              className="w-full h-full object-cover transition-all duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-cream-200">
              <span className="text-beige-400 text-4xl">👗</span>
            </div>
          )}

          {/* Sale badge */}
          {product.salePrice && (
            <div className="absolute top-3 right-3 bg-dark-800 text-cream-100 text-[10px] px-2 py-1 tracking-widest">
              SALE
            </div>
          )}

          {/* Wishlist button */}
          <div className="absolute top-3 left-3 w-8 h-8 bg-cream-50/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <WishlistButton productId={product.id} productName={product.nameAr} size="sm" />
          </div>

          {/* Quick add overlay */}
          <div className={`absolute bottom-0 left-0 right-0 bg-dark-800/90 transition-all duration-300 ${
            hovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
          }`}>
            <button
              onClick={handleQuickAdd}
              className="w-full py-3 text-cream-100 text-xs tracking-widest uppercase flex items-center justify-center gap-2 hover:bg-gold-600 transition-colors"
            >
              <ShoppingBag size={14} />
              أضف للسلة
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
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
                <span className="text-gold-500 font-bold text-sm">{product.salePrice.toLocaleString()} ج.م</span>
                <span className="text-beige-400 text-xs line-through">{product.price.toLocaleString()} ج.م</span>
              </>
            ) : (
              <span className="text-dark-700 font-bold text-sm">{product.price.toLocaleString()} ج.م</span>
            )}
          </div>
          {/* Color dots */}
          {product.colors?.length > 0 && (
            <div className="flex gap-1 mt-2">
              {product.colors.slice(0, 4).map((color) => (
                <div key={color}
                  title={color}
                  className="w-3 h-3 rounded-full border border-cream-300"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
