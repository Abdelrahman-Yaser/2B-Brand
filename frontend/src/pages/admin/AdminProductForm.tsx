import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { productsApi } from '../../axios/api';
import ImageUploader from '../../components/ui/ImageUploader';

const emptyForm = {
  nameAr: '', nameEn: '', descriptionAr: '', price: '',
  salePrice: '', type: 'sneakers', gender: 'men',
  sizes: '', colors: '', images: [] as string[], imageUrlsInput: '', stock: '0', isFeatured: false,
};

interface Props {
  isOpen: boolean;
  editProduct: any;
  onClose: () => void;
  onRefresh: () => void;
}

export default function AdminProductForm({ isOpen, editProduct, onClose, onRefresh }: Props) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // تهيئة الفورم عند الفتح (سواء إضافة أو تعديل)
  useEffect(() => {
    if (editProduct) {
      setForm({
        nameAr: editProduct.nameAr, nameEn: editProduct.nameEn, descriptionAr: editProduct.descriptionAr || '',
        price: editProduct.price, salePrice: editProduct.salePrice || '',
        type: editProduct.type, gender: editProduct.gender,
        sizes: editProduct.sizes?.join(', ') || '',
        colors: editProduct.colors?.join(', ') || '',
        images: editProduct.images || [],
        imageUrlsInput: editProduct.images?.join(', ') || '',
        stock: editProduct.stock, isFeatured: editProduct.isFeatured,
      });
    } else {
      setForm(emptyForm);
    }
  }, [editProduct, isOpen]);

  const handleSave = async () => {
    if (!form.nameAr || !form.price) { toast.error('الاسم والسعر مطلوبين'); return; }
    setSaving(true);
    try {
      const manualUrls = form.imageUrlsInput ? form.imageUrlsInput.split(',').map(s => s.trim()).filter(Boolean) : [];
      const combinedImages = Array.from(new Set([...form.images, ...manualUrls]));

      const data = {
        ...form,
        price: Number(form.price),
        salePrice: form.salePrice ? Number(form.salePrice) : undefined,
        stock: Number(form.stock),
        sizes: typeof form.sizes === 'string' ? form.sizes.split(',').map((s) => s.trim()).filter(Boolean) : form.sizes,
        colors: typeof form.colors === 'string' ? form.colors.split(',').map((s) => s.trim()).filter(Boolean) : form.colors,
        images: combinedImages, 
      };

      if (editProduct) {
        await productsApi.update(editProduct.id, data);
        toast.success('تم التعديل ✦');
      } else {
        await productsApi.create(data);
        toast.success('تم الإضافة ✦');
      }
      onRefresh(); // تحديث الجدول في الصفحة الرئيسية
      onClose();   // إغلاق المودال
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-lg shadow-xl">
        <div className="sticky top-0 bg-cream-50 border-b border-cream-200 px-8 py-5 flex items-center justify-between z-10">
          <h2 className="font-display text-xl text-dark-800">
            {editProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}
          </h2>
          <button onClick={onClose} className="text-beige-400 hover:text-dark-700 text-xl leading-none">✕</button>
        </div>

        <div className="px-8 py-6 space-y-5">
          {/* Images */}
          <div>
            <label className="block text-xs  tracking-widest uppercase text-dark-600 mb-3 font-medium">صور المنتج</label>
            <div className="mb-4">
              <input type="text" value={form.imageUrlsInput} onChange={(e) => setForm(f => ({ ...f, imageUrlsInput: e.target.value }))}
                placeholder="روابط مباشرة مفصولة بفاصلة" className="w-full text-black border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
            </div>
            <ImageUploader value={form.images} onChange={(urls) => setForm(f => ({ ...f, images: urls }))} maxImages={5} folder="2B/products" />
          </div>

          <div className="gold-divider" />

          {/* Names */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">الاسم بالعربي *</label>
              <input value={form.nameAr} onChange={(e) => setForm(f => ({ ...f, nameAr: e.target.value }))} className="w-full border border-cream-300 bg-white text-black  px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
            </div>
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">الاسم بالإنجليزي</label>
              <input value={form.nameEn} onChange={(e) => setForm(f => ({ ...f, nameEn: e.target.value }))} className="w-full border  text-black border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">الوصف</label>
            <textarea value={form.descriptionAr} onChange={(e) => setForm(f => ({ ...f, descriptionAr: e.target.value }))} rows={2} className="w-full border text-black border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400 resize-none" />
          </div>

          {/* Price + Sale price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">السعر (ج.م) *</label>
              <input type="number" value={form.price} onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))} className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400 text-black" />
            </div>
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">سعر بعد الخصم</label>
              <input type="number" value={form.salePrice} onChange={(e) => setForm(f => ({ ...f, salePrice: e.target.value }))} className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400 text-black" />
            </div>
          </div>

          {/* Type + Gender */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-black  text-xs tracking-widest uppercase text-dark-600 mb-1.5">النوع</label>
              <select value={form.type} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))} className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm  text-black focus:outline-none focus:border-gold-400">

                <option value="tshirt">تيشرت</option>
                <option value="pants">بنطلون</option>
                <option value="hoodie">هودي</option>
                <option value="socks">شرابات</option>
              </select>
            </div>
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">الجنس</label>
              <select value={form.gender} onChange={(e) => setForm(f => ({ ...f, gender: e.target.value }))} className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400 text-black">
                <option value="men">رجالي</option>
              </select>
            </div>
          </div>

          {/* Sizes + Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">المقاسات</label>
              <input value={form.sizes} onChange={(e) => setForm(f => ({ ...f, sizes: e.target.value }))} placeholder="S, M, L" className="w-full border border-cream-300 bg-white px-3 py-2.5  text-black text-sm focus:outline-none focus:border-gold-400" />
            </div>
            <div>
              <label className="block text-black text-xs tracking-widest uppercase text-dark-600 mb-1.5">المخزون</label>
              <input type="number" value={form.stock} onChange={(e) => setForm(f => ({ ...f, stock: e.target.value }))} className="w-full border border-cream-300 bg-white px-3 py-2.5 text-black text-sm focus:outline-none focus:border-gold-400" />
            </div>
          </div>

          {/* Colors */}
          <div>
            <label className="block text-black   text-xs tracking-widest uppercase text-dark-600 mb-1.5">الألوان</label>
            <input value={form.colors} onChange={(e) => setForm(f => ({ ...f, colors: e.target.value }))} placeholder="أسود, أبيض" className="w-full border border-cream-300 bg-white px-3 py-2.5 text-black text-sm focus:outline-none focus:border-gold-400" />
          </div>

          {/* Featured */}
          <label className="flex items-center  text-black  gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm(f => ({ ...f, isFeatured: e.target.checked }))} className="accent-gold-500 text-black  w-4 h-4" />
            <span className="text-sm text-dark-700">منتج مميز ✦</span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} disabled={saving} className="btn-luxury flex-1 disabled:opacity-50 disabled:cursor-not-allowed">
              {saving ? 'جاري الحفظ...' : (editProduct ? 'حفظ التعديلات' : 'إضافة المنتج')}
            </button>
            <button onClick={onClose} className="bg-black text-white flex-1">إلغاء</button>
          </div>
        </div>
      </div>
    </div>
  );
}