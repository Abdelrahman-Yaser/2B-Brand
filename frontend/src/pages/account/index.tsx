 
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { LogOut, Package, User, Heart } from 'lucide-react';
import { useAuthStore } from '../../lib/store';
import { ordersApi } from '../../axios/api';

const statusLabels: Record<string, { label: string; color: string }> = {
  pending:   { label: 'في الانتظار', color: 'bg-cream-200 text-beige-700' },
  confirmed: { label: 'تم التأكيد',  color: 'bg-blue-50 text-blue-700' },
  shipped:   { label: 'تم الشحن',    color: 'bg-amber-50 text-amber-700' },
  delivered: { label: 'تم التوصيل', color: 'bg-green-50 text-green-700' },
  cancelled: { label: 'ملغي',        color: 'bg-red-50 text-red-700' },
};

export default function AccountPage() {
 const { user, logout, hasHydrated } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);


useEffect(() => {
  // Wait until Zustand restores the session
  if (!hasHydrated) return;

  // Redirect only after hydration is complete
  if (!user) {
    router.replace('/auth/login?redirect=/account');
    return;
  }

  let cancelled = false;

  const loadOrders = async () => {
    try {
      setLoading(true);

      const res = await ordersApi.getMyOrders();

      if (!cancelled) {
        setOrders(res.data || []);
      }
    } catch (error) {
      if (!cancelled) {
        console.error('Failed to load orders:', error);
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadOrders();

  return () => {
    cancelled = true;
  };

}, [hasHydrated, user?.id, router]);

const handleLogout = () => {
  logout();
  router.replace('/');
};

if (!hasHydrated || !user) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-cream-50">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />

        <p className="text-sm text-beige-500">
          {!hasHydrated
            ? 'جاري استعادة حسابك...'
            : 'جاري تحويلك لتسجيل الدخول...'}
        </p>
      </div>
    </main>
  );
}

  return (
    <main className="min-h-screen bg-cream-50 pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-10">
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">My Account</p>
          <h1 className="font-display text-3xl text-dark-800">حسابي</h1>
        </div>

        {/* User card */}
        <div className="bg-white border border-cream-200 p-6 flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-dark-800 flex items-center justify-center">
              <User size={20} className="text-gold-400" />
            </div>
            <div>
              <p className="font-medium text-dark-800">{user.name}</p>
              <p className="text-sm text-beige-500">{user.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-beige-500 hover:text-red-500 transition-colors">
            <LogOut size={16} />
            خروج
          </button>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <Link href="/wishlist" className="bg-white border border-cream-200 p-4 flex items-center gap-3 hover:border-gold-400 transition-colors group">
            <Heart size={18} className="text-red-400" />
            <span className="text-sm text-dark-700 group-hover:text-gold-600 transition-colors">المفضلة</span>
          </Link>
          <Link href="/products" className="bg-white border border-cream-200 p-4 flex items-center gap-3 hover:border-gold-400 transition-colors group">
            <Package size={18} className="text-gold-500" />
            <span className="text-sm text-dark-700 group-hover:text-black transition-colors">تسوق الآن</span>
          </Link>
        </div>

        {/* Orders */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Package size={18} className="text-gold-500" />
            <h2 className="text-sm tracking-widest uppercase text-dark-700 font-medium">طلباتي</h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-cream-200 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 border border-cream-200">
              <Package size={40} className="text-cream-300 mx-auto mb-3" />
              <p className="text-beige-500">مفيش طلبات لحد دلوقتي</p>
              <Link href="/products" className="btn-luxury inline-block mt-5 text-xs">
                ابدأ التسوق
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="bg-white border border-cream-200 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-dark-800 text-sm">{order.orderNumber}</p>
                      <p className="text-xs text-beige-500 mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('ar-EG', {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-3 py-1 ${statusLabels[order.status]?.color || 'bg-cream-200'}`}>
                        {statusLabels[order.status]?.label || order.status}
                      </span>
                      <span className="font-display text-dark-800">{Number(order.total).toLocaleString()} ج.م</span>
                    </div>
                  </div>

                  {order.items?.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto">
                      {order.items.map((item: any) => (
                        <div key={item.id} className="flex-shrink-0 w-12 h-12 bg-cream-200 overflow-hidden">
                          {item.productImage && (
                            <img src={item.productImage} className="w-full h-full object-cover" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
