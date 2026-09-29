 
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Heart, ShoppingBag, Trash2, ArrowLeft, ShoppingCart } from 'lucide-react';
import { useAuthStore, useCartStore, useWishlistStore } from '../../lib/store';
import { wishlistApi } from '../../axios/api';
import StarRating from '../../components/ui/StarRating';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { user }                        = useAuthStore();
  const { addItem, openCart }           = useCartStore();
  const { fetch: fetchWishlist, toggle } = useWishlistStore();
  const router                          = useRouter();

  const [items, setItems]         = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [movingId, setMovingId]   = useState<string | null>(null);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    loadWishlist();
  }, [user]);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const res = await wishlistApi.get();
      setItems(res.data.items || []);
    } catch {}
    setLoading(false);
  };

  const handleRemove = async (productId: string) => {
    await toggle(productId);
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
    toast('اتشال من المفضلة', { icon: '🤍' });
  };

  const handleMoveToCart = async (item: any) => {
    const product = item.product;
    setMovingId(item.product_id);

    try {
      // 1. استدعاء مسار النقل في الباك إند (الذي ينقل للسلة ويحذفه من المفضلة تلقائياً)
      await wishlistApi.moveToCart(product.id);

      // 2. تحديث حالة السلة والمفضلة في الـ Frontend
      await useCartStore.getState().fetchCart?.(); // تحديث سلة التسوق من السيرفر إن وجد، أو استخدام addItem بحذر
      await fetchWishlist();
      
      setItems((prev) => prev.filter((i) => i.product_id !== product.id));

      toast.success('اتضاف للسلة ✦');
      openCart();
    } catch (err: any) {
      console.error("Move to cart error:", err.response?.data || err);
      toast.error(err.response?.data?.message || 'حدث خطأ أثناء النقل للسلة');
    } finally {
      setMovingId(null);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('هتمسح كل المفضلة؟')) return;
    await wishlistApi.clear();
    await fetchWishlist();
    setItems([]);
    toast('اتمسحت المفضلة', { icon: '🗑️' });
  };

  if (!user) return null;

  return (
    <main className="min-h-screen bg-white pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-6">

        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">Wishlist</p>
            <h1 className="font-display text-3xl text-dark-800 flex items-center gap-3">
              المفضلة
              {items.length > 0 && (
                <span className="text-base font-normal text-beige-500 font-sans">
                  ({items.length} منتج)
                </span>
              )}
            </h1>
          </div>
          {items.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-sm text-beige-400 hover:text-red-400 transition-colors flex items-center gap-1.5"
            >
              <Trash2 size={14} />
              مسح الكل
            </button>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-black text-whiteanimate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-cream-200 flex items-center  rounded justify-center mb-6">
              <Heart size={32} className="text-cream-400" />
            </div>
            <h2 className="font-display text-2xl text-dark-800 mb-3">المفضلة فاضية</h2>
            <p className="text-beige-500 text-sm mb-8">
              احفظ المنتجات اللي عجبتك عشان ترجعلها بعدين
            </p>
            <Link href="/products" className="bg-black text-white rounded flex items-center gap-2 px-4 py-2 text-sm hover:bg-gold-600 transition-colors">
              <ShoppingBag size={16} />
              ابدأ التسوق
            </Link>
          </div>
        ) : (
          <>
            {/* Products grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {items.map((item) => {
                const product = item.product;
                const isMoving = movingId === item.product_id;

                return (
                  <div key={item.id} className="group relative bg-white border border-cream-200">
                    {/* Image */}
                    <Link href={`/products/${product.id}`} className="block">
                      <div className="aspect-[3/4] overflow-hidden bg-black text-white relative">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.nameAr}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">👗</div>
                        )}

                        {/* Sale badge */}
                        {product.salePrice && (
                          <div className="absolute top-2 right-2 bg-dark-800 text-cream-100 text-[9px] px-2 py-0.5 tracking-widest">
                            SALE
                          </div>
                        )}

                        {/* Remove button */}
                        <button
                          onClick={(e) => { e.preventDefault(); handleRemove(item.product_id); }}
                          className="absolute top-2 left-2 w-7 h-7 bg-cream-50/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                          title="إزالة من المفضلة"
                        >
                          <Heart size={13} className="fill-red-400 text-red-400" />
                        </button>
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="p-3">
                      <Link href={`/products/${product.id}`}>
                        <h3 className="text-sm font-medium text-dark-800 truncate hover:text-gold-600 transition-colors">
                          {product.nameAr}
                        </h3>
                        <p className="text-xs text-beige-400 mt-0.5 truncate">{product.nameEn}</p>
                      </Link>

                      {/* Stars */}
                      {product.reviewCount > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <StarRating value={product.avgRating || 0} size="sm" />
                          <span className="text-[10px] text-beige-400">({product.reviewCount})</span>
                        </div>
                      )}

                      {/* Price */}
                      <div className="flex items-baseline gap-2 mt-2 mb-3">
                        <span className="font-bold text-sm text-dark-800">
                          {Number(product.salePrice || product.price).toLocaleString()} ج.م
                        </span>
                        {product.salePrice && (
                          <span className="text-xs text-beige-400 line-through">
                            {Number(product.price).toLocaleString()} ج.م
                          </span>
                        )}
                      </div>

                      {/* Move to cart button */}
                      <button
                        onClick={() => handleMoveToCart(item)}
                        disabled={isMoving || product.stock === 0}
                        className={`w-full flex items-center justify-center gap-2 py-2.5 text-xs transition-all duration-300 disabled:opacity-50 ${
                          product.stock === 0
                            ? 'bg-cream-200 text-beige-500 cursor-not-allowed'
                            : 'bg-dark-800 text-cream-100 hover:bg-gold-600'
                        }`}
                      >
                        {isMoving ? (
                          <span className="animate-pulse">جاري الإضافة...</span>
                        ) : product.stock === 0 ? (
                          'نفد المخزون'
                        ) : (
                          <>
                            <ShoppingCart size={13} />
                            أضف للسلة
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom CTA */}
            <div className="mt-10 text-center">
              <Link href="/products" className="bg-black text-white inline-flex items-center gap-2 text-xs">
                <ArrowLeft size={14} />
                متابعة التسوق
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
