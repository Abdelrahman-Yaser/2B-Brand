import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Plus, Edit2, Trash2, Package, ShoppingBag, TrendingUp, Users } from 'lucide-react';
import { useAuthStore } from '../../lib/store';
import { productsApi, ordersApi } from '../../axios/api';
import ImageUploader from '../../components/ui/ImageUploader';
import AdminOrdersTab from '../../components/admin/AdminOrdersTab';
import AdminReviewsTab from '../../components/admin/AdminReviewsTab';
import AdminCouponsTab from '../../components/admin/AdminCouponsTab';
import AdminGuard from '../../components/admin/AdminGuard';
import Link from 'next/link';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  pending: 'bg-cream-200 text-beige-700', confirmed: 'bg-blue-50 text-blue-700',
  shipped: 'bg-amber-50 text-amber-700', delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-600',
};
const statusLabels: Record<string, string> = {
  pending: 'انتظار', confirmed: 'مؤكد', shipped: 'تم الشحن',
  delivered: 'تم التوصيل', cancelled: 'ملغي',
};

const emptyForm = {
  nameAr: '', nameEn: '', descriptionAr: '', price: '',
  salePrice: '', type: 'sneakers', gender: 'men',
  sizes: '', colors: '', images: [] as string[], imageUrlsInput: '', stock: '0', isFeatured: false,
};

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'products' | 'orders' | 'reviews' | 'coupons'>('products');
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);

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

  const handleSave = async () => {
    if (!form.nameAr || !form.price) { toast.error('الاسم والسعر مطلوبين'); return; }
    try {
      // دمج الصور المرفوعة مع الروابط النصية المكتوبة يدوياً في الحقل النصي
      const manualUrls = form.imageUrlsInput
        ? form.imageUrlsInput.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      
      const combinedImages = Array.from(new Set([...form.images, ...manualUrls]));

      const data = {
        ...form,
        price: Number(form.price),
        salePrice: form.salePrice ? Number(form.salePrice) : undefined,
        stock: Number(form.stock),
        sizes: typeof form.sizes === 'string'
          ? form.sizes.split(',').map((s) => s.trim()).filter(Boolean)
          : form.sizes,
        colors: typeof form.colors === 'string'
          ? form.colors.split(',').map((s) => s.trim()).filter(Boolean)
          : form.colors,
        images: combinedImages, 
      };

      if (editProduct) {
        await productsApi.update(editProduct.id, data);
        toast.success('تم التعديل ✦');
      } else {
        await productsApi.create(data);
        toast.success('تم الإضافة ✦');
      }
      setShowForm(false);
      setEditProduct(null);
      setForm(emptyForm);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const handleEdit = (p: any) => {
    setEditProduct(p);
    setForm({
      nameAr: p.nameAr, nameEn: p.nameEn, descriptionAr: p.descriptionAr || '',
      price: p.price, salePrice: p.salePrice || '',
      type: p.type, gender: p.gender,
      sizes: p.sizes?.join(', ') || '',
      colors: p.colors?.join(', ') || '',
      images: p.images || [],
      imageUrlsInput: p.images?.join(', ') || '', // وضع الروابط الحالية في خانة النص لتسهيل التعديل
      stock: p.stock, isFeatured: p.isFeatured,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هتحذف المنتج ده؟')) return;
    await productsApi.delete(id);
    toast.success('تم الحذف');
    loadData();
  };

  const openNewForm = () => {
    setEditProduct(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <AdminGuard>
    <main className="min-h-screen bg-cream-50 pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-6">

        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">Admin Panel</p>
            <h1 className="font-display text-3xl text-dark-800">لوحة التحكم</h1>
          </div>
          <div className="flex gap-3 items-center">
            <Link href="/admin/analytics" className="btn-outline text-xs flex items-center gap-2">
              <TrendingUp size={14} /> الإحصائيات
            </Link>
            {tab === 'products' && (
              <button onClick={openNewForm} className="btn-luxury flex items-center gap-2 text-xs">
                <Plus size={16} /> منتج جديد
              </button>
            )}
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
            <div key={label} className="bg-cream-100 border border-cream-200 p-5">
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

        {/* Products Table */}
        {tab === 'products' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-cream-200 text-xs tracking-widest text-beige-500 uppercase">
                  <th className="text-right py-3 pr-4">المنتج</th>
                  <th className="text-right py-3">النوع</th>
                  <th className="text-right py-3">الجنس</th>
                  <th className="text-right py-3">السعر</th>
                  <th className="text-right py-3">المخزون</th>
                  <th className="text-right py-3">مميز</th>
                  <th className="py-3"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-cream-100">
                    <td colSpan={7} className="py-4"><div className="h-4 bg-cream-200 animate-pulse rounded" /></td>
                  </tr>
                )) : products.map((p) => (
                  <tr key={p.id} className="border-b border-cream-100 hover:bg-cream-100 transition-colors">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-cream-200 flex-shrink-0 overflow-hidden">
                          {p.images?.[0] && <img src={p.images[0]} className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <p className="font-medium text-dark-800 truncate max-w-[160px]">{p.nameAr}</p>
                          <p className="text-xs text-beige-400 truncate max-w-[160px]">{p.nameEn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-beige-600">{p.type === 'sneakers' ? 'كوتشي' : p.type === 'tshirt' ? 'تيشرت' : 'بنطلون'}</td>
                    <td className="py-4 text-beige-600">{p.gender === 'men' ? 'رجالي' : p.gender === 'women' ? ' ' : 'للجنسين'}</td>
                    <td className="py-4">
                      <span className="font-medium">{Number(p.salePrice || p.price).toLocaleString()}</span>
                      {p.salePrice && <span className="text-xs text-beige-400 line-through mr-1">{Number(p.price).toLocaleString()}</span>}
                      <span className="text-beige-400 text-xs"> ج.م</span>
                    </td>
                    <td className={`py-4 font-medium ${p.stock < 10 ? 'text-red-500' : 'text-green-600'}`}>{p.stock}</td>
                    <td className="py-4">{p.isFeatured ? <span className="text-gold-500">✦</span> : <span className="text-cream-300">—</span>}</td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(p)} className="text-beige-400 hover:text-gold-500 transition-colors"><Edit2 size={15} /></button>
                        <button onClick={() => handleDelete(p.id)} className="text-beige-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <AdminOrdersTab orders={orders} onRefresh={loadData} />
        )}

        {/* Reviews */}
        {tab === 'reviews' && (
          <AdminReviewsTab />
        )}

        {/* Coupons */}
        {tab === 'coupons' && (
          <AdminCouponsTab />
        )}
      </div>

      {/* ── Product Form Modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-cream-50 w-full max-w-2xl max-h-[92vh] overflow-y-auto">

            {/* Modal header */}
            <div className="sticky top-0 bg-cream-50 border-b border-cream-200 px-8 py-5 flex items-center justify-between z-10">
              <h2 className="font-display text-xl text-dark-800">
                {editProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}
              </h2>
              <button onClick={() => { setShowForm(false); setEditProduct(null); }}
                className="text-beige-400 hover:text-dark-700 text-xl leading-none">✕</button>
            </div>

            <div className="px-8 py-6 space-y-5">

              {/* Image uploader & URL input options */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-3 font-medium">
                  صور المنتج (رفع أو روابط مباشرة)
                </label>
                
                {/* حقل إدخال الروابط النصية المباشرة */}
                <div className="mb-4">
                  <input
                    type="text"
                    value={form.imageUrlsInput}
                    onChange={(e) => setForm(f => ({ ...f, imageUrlsInput: e.target.value }))}
                    placeholder="أدخل روابط الصور مفصولة بفاصلة (https://... , https://...)"
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400"
                  />
                  <p className="text-[11px] text-beige-500 mt-1">يمكنك لصق روابط مباشرة للصور فاصل بينها بفاصلة (,) بدلاً من الرفع.</p>
                </div>

                <ImageUploader
                  value={form.images}
                  onChange={(urls) => setForm(f => ({ ...f, images: urls }))}
                  maxImages={5}
                  folder="2B/products"
                />
              </div>

              <div className="gold-divider" />

              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">الاسم بالعربي *</label>
                  <input value={form.nameAr} onChange={(e) => setForm(f => ({ ...f, nameAr: e.target.value }))}
                    placeholder="كوتشي كلاسيك"
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">الاسم بالإنجليزي</label>
                  <input value={form.nameEn} onChange={(e) => setForm(f => ({ ...f, nameEn: e.target.value }))}
                    placeholder="Classic Sneaker"
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">الوصف</label>
                <textarea value={form.descriptionAr} onChange={(e) => setForm(f => ({ ...f, descriptionAr: e.target.value }))}
                  rows={2} placeholder="وصف المنتج..."
                  className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400 resize-none" />
              </div>

              {/* Price + Sale price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">السعر (ج.م) *</label>
                  <input type="number" value={form.price} onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="850"
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">سعر بعد الخصم (اختياري)</label>
                  <input type="number" value={form.salePrice} onChange={(e) => setForm(f => ({ ...f, salePrice: e.target.value }))}
                    placeholder="650"
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
                </div>
              </div>

              {/* Type + Gender */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">النوع</label>
                  <select value={form.type} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400">
                    <option value="sneakers">كوتشي</option>
                    <option value="tshirt">تيشرت</option>
                    <option value="pants">بنطلون</option>
                    <option value="hoodie">هودي</option>
                    <option value="socks">شرابات</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">الجنس</label>
                  <select value={form.gender} onChange={(e) => setForm(f => ({ ...f, gender: e.target.value }))}
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400">
                    <option value="men">رجالي</option>
                    <option value="women">حريمي</option>
                    <option value="unisex">للجنسين</option>
                  </select>
                </div>
              </div>

              {/* Sizes + Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">المقاسات</label>
                  <input value={form.sizes} onChange={(e) => setForm(f => ({ ...f, sizes: e.target.value }))}
                    placeholder="40, 41, 42, 43 أو S, M, L, XL"
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">المخزون</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm(f => ({ ...f, stock: e.target.value }))}
                    className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">
                  الألوان (أسماء أو hex مفصولة بفاصلة)
                </label>
                <input value={form.colors} onChange={(e) => setForm(f => ({ ...f, colors: e.target.value }))}
                  placeholder="أسود, أبيض, بيج أو #000000"
                  className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
              </div>

              {/* Featured checkbox */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isFeatured}
                  onChange={(e) => setForm(f => ({ ...f, isFeatured: e.target.checked }))}
                  className="accent-gold-500 w-4 h-4" />
                <span className="text-sm text-dark-700">
                  منتج مميز — يظهر في الصفحة الرئيسية ✦
                </span>
              </label>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="btn-luxury flex-1">
                  {editProduct ? 'حفظ التعديلات' : 'إضافة المنتج'}
                </button>
                <button onClick={() => { setShowForm(false); setEditProduct(null); }} className="btn-outline flex-1">
                  إلغاء
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </main>
    </AdminGuard>
  );
}