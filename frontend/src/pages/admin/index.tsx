import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Plus, Package, ShoppingBag, TrendingUp, Users } from 'lucide-react';
import { useAuthStore } from '../../lib/store';
import { productsApi, ordersApi } from '../../axios/api';
import AdminGuard from '../../components/admin/AdminGuard';
import AdminOrdersTab from '../../components/admin/AdminOrdersTab';
import AdminReviewsTab from '../../components/admin/AdminReviewsTab';
import AdminCouponsTab from '../../components/admin/AdminCouponsTab';
import AdminProductsTable from '../admin/AdminProductsTable';
import AdminProductForm from '../admin/AdminProductForm';
import SuppliersPage from './SuppliersPage/suppliersPage'
export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'products' | 'orders' | 'reviews' | 'coupons'>('products');
  
  // States للمودال الخاص بالمنتجات
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    if (user.role !== 'admin') { router.push('/'); return; }
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([
        productsApi.getAll({ limit: 100 }),
        ordersApi.getMyOrders(),
      ]);
      setProducts(pRes.data.products || []);
      setOrders(oRes.data || []);
    } catch {}
    setLoading(false);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('هتحذف المنتج ده؟')) return;
    try {
      await productsApi.delete(id);
      toast.success('تم الحذف');
      loadData();
    } catch (err: any) {
      toast.error('حدث خطأ أثناء الحذف');
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <AdminGuard>
      <main className="min-h-screen bg-white text-white pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-6">

          {/* Header */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">Admin Panel</p>
              <h1 className="font-display text-3xl text-dark-800">لوحة التحكم</h1>
            </div>
            <div className="flex gap-3 items-center">
              <Link href="/admin/analytics" className="bg-black text-white text-xs flex items-center gap-2">
                <TrendingUp size={14} /> الإحصائيات
              </Link>
              {tab === 'products' && (
                <button onClick={() => { setEditProduct(null); setShowForm(true); }} className="btn-luxury flex items-center gap-2 text-xs">
                  <Plus size={16} /> منتج جديد
                </button>
              )}
                  
              <Link href="/admin/suppliersPage" className="bg-black rounded text-white text-xs flex items-center gap-2">
                <Package size={14} /> الموردين
              </Link>
            </div>
            </div>  

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Package, label: 'المنتجات', value: products.length, color: 'text-gold-500' },
              { icon: ShoppingBag, label: 'الطلبات', value: orders.length, color: 'text-blue-500' },
              { icon: TrendingUp, label: 'إجمالي المبيعات', value: orders.reduce((s, o) => s + Number(o.total), 0).toLocaleString() + ' ج.م', color: 'text-green-600' },
              { icon: Users, label: 'طلبات معلقة', value: orders.filter(o => o.status === 'pending').length, color: 'text-amber-500' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="bg-white border border-cream-200 p-5">
                <Icon size={20} className={`${color} mb-2`} />
                <p className="font-display text-2xl text-dark-800">{value}</p>
                <p className="text-xs text-beige-500 mt-1 tracking-wide">{label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b border-cream-200">
            {(['products', 'orders', 'reviews', 'coupons'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-6 py-3 text-sm tracking-widest transition-colors ${tab === t ? 'border-b-2 border-gold-500 text-gold-600 font-medium' : 'text-beige-500 hover:text-dark-700'}`}>
                {t === 'products' ? 'المنتجات' : t === 'orders' ? 'الطلبات' : t === 'reviews' ? 'التقييمات ⭐' : 'الكوبونات 🏷️'}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          {tab === 'products' && (
            <AdminProductsTable 
              products={products} 
              loading={loading} 
              onEdit={(p) => { setEditProduct(p); setShowForm(true); }} 
              onDelete={handleDeleteProduct} 
            />
          )}
          {tab === 'orders' && <AdminOrdersTab orders={orders} onRefresh={loadData} />}
          {tab === 'reviews' && <AdminReviewsTab />}
          {tab === 'coupons' && <AdminCouponsTab />}
        </div>

        {/* Modal */}
        <AdminProductForm 
          isOpen={showForm} 
          editProduct={editProduct} 
          onClose={() => { setShowForm(false); setEditProduct(null); }} 
          onRefresh={loadData} 
        />
      </main>
    </AdminGuard>
  );
}